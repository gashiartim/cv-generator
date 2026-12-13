// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { StrictMode } from 'react'
import { createCV, CURRENT_SCHEMA_VERSION, richTextFromPlain, setSummaryText, updateContactDetails, type CV } from '~/cv'
import { sectionOfType, sequentialIds } from '~/cv/testing/test-helpers'
import { createEditorStore, type EditorRepository } from '~/editor/state/editor-store'
import { useEditorSession } from '~/editor/state/use-editor-session'
import { createLocalChangeFeed } from '~/session-ports'
import type { CVChangeFeed } from '~/session-ports'
import { createSaveTracker } from '~/session-ports'
import { createMemoryPendingEditStorage, createPendingEditStore, InMemoryCVRepository } from '~/storage'
import { testTimers } from '~/app/testing/test-services'

/**
 * Two editor sessions of the same CV (two tabs, or an editor that closes and
 * opens again). No change may be lost without the user's choice.
 */

const DELAY = 800
let tick = 0
/** A clock that moves forward on each call. */
const clock = { now: () => new Date(Date.UTC(2026, 4, 1, 0, 0, 0, ++tick)).toISOString() }

const rename = (name: string) => (cv: CV) => updateContactDetails(cv, { name })
const summary = (text: string) => (cv: CV) => setSummaryText(cv, sectionOfType(cv, 'summary').id, richTextFromPlain(text))
const summaryOf = (cv: CV | null) => {
  const section = cv && sectionOfType(cv, 'summary')
  return section && 'text' in section.content ? section.content.text.map((span) => span.text).join('') : ''
}

async function world() {
  const ids = sequentialIds('id')
  const repository = new InMemoryCVRepository({ context: { now: clock.now, newId: ids, locale: 'en-GB' } })
  const cv = createCV({ now: '2026-01-01T00:00:00.000Z', locale: 'en-GB', newId: ids })
  await repository.save(cv)
  const feed = createLocalChangeFeed()
  const open = async (changes: CVChangeFeed = feed, wrap: (r: EditorRepository) => EditorRepository = (r) => r) => {
    const loaded = (await repository.get(cv.id))!
    const store = createEditorStore({
      cv: loaded,
      repository: wrap(repository),
      clock,
      newId: sequentialIds('new'),
      changes,
      timers: testTimers,
      autosaveDelayMs: DELAY,
    })
    store.connect()
    return store
  }
  return { repository, cv, feed, open }
}

const quietFeed: CVChangeFeed = { publish: () => undefined, subscribe: () => () => undefined }

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('two sessions of the same CV (scenario A: two tabs)', () => {
  it('a session with no changes loads the CV that the other session saved', async () => {
    const { open } = await world()
    const tabA = await open()
    const tabB = await open()
    tabA.edit(rename('Jane'))
    await vi.advanceTimersByTimeAsync(DELAY)

    expect(tabB.state.get().cv.contactDetails.name).toBe('Jane')
    expect(tabB.state.get().saveStatus).toEqual({ kind: 'saved' })

    tabB.edit(summary('Hello'))
    await vi.advanceTimersByTimeAsync(DELAY)
    expect(tabB.state.get().saveStatus).toEqual({ kind: 'saved' })
  })

  it('a session with unsaved changes gets a conflict and saves nothing over the other change', async () => {
    const { open, repository, cv } = await world()
    const tabA = await open()
    const tabB = await open()
    tabA.edit(rename('Jane'))
    tabB.edit(summary('Hello'))
    await vi.advanceTimersByTimeAsync(DELAY)

    expect(tabB.state.get().saveStatus).toEqual({ kind: 'conflict' })
    const stored = await repository.get(cv.id)
    expect(stored?.contactDetails.name).toBe('Jane')
    expect(summaryOf(stored)).toBe('')
    // The change of tab B stays in memory, and later edits do not save.
    tabB.edit(summary('Hello again'))
    await vi.advanceTimersByTimeAsync(DELAY * 2)
    expect(summaryOf(await repository.get(cv.id))).toBe('')
    expect(summaryOf(tabB.state.get().cv)).toBe('Hello again')
  })

  it('compare-and-save finds the conflict also when the change feed does not deliver', async () => {
    const { open, repository, cv } = await world()
    const tabA = await open(quietFeed)
    const tabB = await open(quietFeed)
    tabA.edit(rename('Jane'))
    await vi.advanceTimersByTimeAsync(DELAY)
    tabB.edit(summary('Hello'))
    await vi.advanceTimersByTimeAsync(DELAY)

    expect(tabB.state.get().saveStatus).toEqual({ kind: 'conflict' })
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Jane')
  })

  it('the user resolves a conflict: "use saved" loads the other version', async () => {
    const { open } = await world()
    const tabA = await open()
    const tabB = await open()
    tabA.edit(rename('Jane'))
    tabB.edit(summary('Hello'))
    await vi.advanceTimersByTimeAsync(DELAY)

    await tabB.resolveConflict('use-saved')
    expect(tabB.state.get().cv.contactDetails.name).toBe('Jane')
    expect(summaryOf(tabB.state.get().cv)).toBe('')
    expect(tabB.state.get().saveStatus).toEqual({ kind: 'saved' })
  })

  it('the user resolves a conflict: "keep mine" saves this version, and the other tab loads it', async () => {
    const { open, repository, cv } = await world()
    const tabA = await open()
    const tabB = await open()
    tabA.edit(rename('Jane'))
    tabB.edit(summary('Hello'))
    await vi.advanceTimersByTimeAsync(DELAY)

    await tabB.resolveConflict('keep-mine')
    await vi.advanceTimersByTimeAsync(0)
    expect(summaryOf(await repository.get(cv.id))).toBe('Hello')
    expect(tabB.state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(summaryOf(tabA.state.get().cv)).toBe('Hello')
  })
})

describe('an editor that closes and opens again (scenario B)', () => {
  /** A repository whose compare-and-save waits until the test releases it. */
  function slowSaves(repository: EditorRepository) {
    const releases: Array<() => void> = []
    const wrapped: EditorRepository = {
      get: (id) => repository.get(id),
      create: (cv) => repository.create(cv),
      recordIds: () => repository.recordIds(),
      saveIfUnchanged: (cv, expected) =>
        new Promise((resolve) => releases.push(() => void repository.saveIfUnchanged(cv, expected).then(resolve))),
    }
    return { wrapped, releaseAll: () => releases.splice(0).forEach((release) => release()) }
  }

  it('the new session waits for the saves of the closed session (save tracker)', async () => {
    const { open, repository, cv } = await world()
    const slow = slowSaves(repository)
    const tracker = createSaveTracker()
    const first = await open(undefined, () => slow.wrapped)
    first.edit(rename('One'))
    await vi.advanceTimersByTimeAsync(DELAY)
    first.edit(rename('Two'))
    tracker.track(cv.id, first.flush())
    first.dispose()

    let opened = false
    const second = tracker.settled(cv.id).then(async () => {
      opened = true
      return open()
    })
    await vi.advanceTimersByTimeAsync(0)
    expect(opened).toBe(false)
    slow.releaseAll()
    await vi.advanceTimersByTimeAsync(0)
    slow.releaseAll()
    const store = await second
    expect(store.state.get().cv.contactDetails.name).toBe('Two')
  })

  it('without the tracker, a session that loaded the older version loads the newer one when it is saved', async () => {
    const { open, repository } = await world()
    const slow = slowSaves(repository)
    const first = await open(undefined, () => slow.wrapped)
    first.edit(rename('One'))
    await vi.advanceTimersByTimeAsync(DELAY)
    slow.releaseAll()
    await vi.advanceTimersByTimeAsync(0)
    first.edit(rename('Two'))
    const closing = first.flush()
    first.dispose()

    const second = await open()
    expect(second.state.get().cv.contactDetails.name).toBe('One')
    slow.releaseAll()
    await closing
    await vi.advanceTimersByTimeAsync(0)
    expect(second.state.get().cv.contactDetails.name).toBe('Two')
  })

  it('without the tracker, an edit in the new session before the older save ends gives a conflict, not a loss', async () => {
    const { open, repository, cv } = await world()
    const slow = slowSaves(repository)
    const first = await open(undefined, () => slow.wrapped)
    first.edit(rename('Two'))
    const closing = first.flush()
    first.dispose()
    const second = await open()
    second.edit(summary('Hello'))
    slow.releaseAll()
    await closing
    await vi.advanceTimersByTimeAsync(DELAY)

    expect(second.state.get().saveStatus).toEqual({ kind: 'conflict' })
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Two')
  })
})

describe('the other version cannot be opened here (deleted, or written by a newer version)', () => {
  async function conflictWith(records: (cv: CV) => Array<readonly [string, unknown]>) {
    const ids = sequentialIds('id')
    const cv = createCV({ now: '2026-01-01T00:00:00.000Z', locale: 'en-GB', newId: ids })
    const repository = new InMemoryCVRepository({ context: { now: clock.now, newId: ids, locale: 'en-GB' }, records: records(cv) })
    const save = vi.spyOn(repository, 'save')
    const store = createEditorStore({
      cv,
      repository,
      clock,
      newId: sequentialIds('new'),
      changes: createLocalChangeFeed(),
      timers: testTimers,
      autosaveDelayMs: DELAY,
    })
    store.connect()
    store.edit(rename('Mine'))
    await vi.advanceTimersByTimeAsync(DELAY)
    const raw = () => (repository as unknown as { records: Map<string, unknown> }).records.get(cv.id)
    return { cv, repository, store, save, raw }
  }

  const newer = (cv: CV) => [[cv.id, { id: cv.id, schemaVersion: CURRENT_SCHEMA_VERSION + 1, secret: 'newer data' }] as const]

  it('"Use the other version" with a record of a newer version writes nothing', async () => {
    const { store, save, raw } = await conflictWith(newer)
    expect(store.state.get().saveStatus).toEqual({ kind: 'conflict' })
    const before = structuredClone(raw())

    expect(await store.resolveConflict('use-saved')).toBe('newer-version')
    expect(store.state.get().saveStatus).toEqual({ kind: 'newer-version' })
    expect(raw()).toEqual(before)
    expect(save).not.toHaveBeenCalled()
  })

  it('"Keep my version" never overwrites a record of a newer version', async () => {
    const { store, save, raw } = await conflictWith(newer)
    const before = structuredClone(raw())

    expect(await store.resolveConflict('keep-mine')).toBe('newer-version')
    expect(store.state.get().saveStatus).toEqual({ kind: 'newer-version' })
    expect(raw()).toEqual(before)
    expect(save).not.toHaveBeenCalled()
  })

  it('"Use the other version" of a deleted CV does not bring it back', async () => {
    const { store, repository } = await conflictWith(() => [])
    // The save finds no stored CV: the other version cannot be opened here.
    expect(store.state.get().saveStatus).toEqual({ kind: 'unavailable' })

    expect(await store.resolveConflict('use-saved')).toBe('unavailable')
    await vi.advanceTimersByTimeAsync(DELAY * 2)
    expect(await repository.list()).toEqual([])
  })

  it('"Keep my version" of a deleted CV stores it again (the user chose it)', async () => {
    const { store, repository, cv } = await conflictWith(() => [])
    expect(await store.resolveConflict('keep-mine')).toBe('kept-mine')
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Mine')
  })

  it('edits after the session ended change nothing and save nothing', async () => {
    const { open, repository, cv } = await world()
    const store = await open()
    store.dispose()
    expect(store.edit(rename('Late')).changed).toBe(false)
    await vi.advanceTimersByTimeAsync(DELAY * 2)
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('')
  })
})

describe('useEditorSession in React StrictMode', () => {
  it('keeps listening to the change feed after the mount, cleanup, mount cycle', async () => {
    const { open, repository, cv, feed } = await world()
    const loaded = (await repository.get(cv.id))!
    const lifecycle = {
      pageLifecycle: { onHide: () => () => undefined, blockClose: () => () => undefined },
      saveTracker: createSaveTracker(),
      pendingEdits: createPendingEditStore(createMemoryPendingEditStorage(), { now: clock.now, newId: sequentialIds('p'), locale: 'en-GB' }),
    }
    const { result } = renderHook(
      () =>
        useEditorSession(
          { cv: loaded, repository, clock, newId: sequentialIds('hook'), changes: feed, timers: testTimers, autosaveDelayMs: DELAY },
          lifecycle,
        ),
      { wrapper: StrictMode },
    )
    const other = await open()
    other.edit(rename('From the other tab'))
    await act(async () => void (await vi.advanceTimersByTimeAsync(DELAY)))

    expect(result.current.state.get().cv.contactDetails.name).toBe('From the other tab')
    result.current.edit(rename('Still editable'))
    expect(result.current.state.get().cv.contactDetails.name).toBe('Still editable')
  })
})

describe('another session saves the same content (for example two tabs recovered the same pending edit)', () => {
  it('a session with the same unsaved content takes the saved version as its base: no conflict, no second save', async () => {
    const { open, repository, cv } = await world()
    const tabA = await open()
    const tabB = await open()
    tabA.edit(rename('Same'))
    tabB.edit(rename('Same'))
    const saves = vi.spyOn(repository, 'saveIfUnchanged')

    await tabA.flush()
    await vi.advanceTimersByTimeAsync(0)

    expect(tabB.state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(tabB.unsavedEdit()).toBeNull()
    await vi.advanceTimersByTimeAsync(DELAY * 2)
    expect(saves).toHaveBeenCalledTimes(1)
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Same')
  })

  it('a session with other unsaved content goes to a conflict', async () => {
    const { open } = await world()
    const tabA = await open()
    const tabB = await open()
    tabA.edit(rename('A'))
    tabB.edit(rename('B'))

    await tabA.flush()
    await vi.advanceTimersByTimeAsync(0)

    expect(tabB.state.get().saveStatus).toEqual({ kind: 'conflict' })
  })
})
