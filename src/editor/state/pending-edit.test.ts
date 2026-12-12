// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { testTimers } from '~/app/testing/test-services'
import { createCV, touchCV, updateContactDetails, type CV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import type { EditorRepository } from '~/editor/state/editor-store'
import { createPendingEditJournal, recoverEdit } from '~/editor/state/pending-edit-journal'
import { useEditorSession } from '~/editor/state/use-editor-session'
import { createLocalChangeFeed, createSaveTracker, type PageLifecycle } from '~/session-ports'
import {
  createMemoryPendingEditStorage,
  createPendingEditStore,
  InMemoryCVRepository,
  pendingEditKey,
  type PendingEditStorage,
} from '~/storage'

/**
 * The write-ahead of unsaved changes when the page goes away: the browser can
 * end the page before the async IndexedDB save of `pagehide` is committed.
 */

const DELAY = 800
const CREATED = '2026-01-01T00:00:00.000Z'
let tick = 0
const clock = { now: () => new Date(Date.UTC(2026, 4, 1, 0, 0, 0, ++tick)).toISOString() }
const context = { now: clock.now, newId: sequentialIds('read'), locale: 'en-GB' }

const rename = (name: string) => (cv: CV) => updateContactDetails(cv, { name })

/** A repository whose conditional saves never settle and never write: the page is gone before the commit. */
function pageGoneRepository(repository: InMemoryCVRepository): EditorRepository {
  return {
    get: (id) => repository.get(id),
    save: (cv) => repository.save(cv),
    saveIfUnchanged: () => new Promise(() => undefined),
  }
}

function fakeLifecycle() {
  const hides = new Set<() => void>()
  const lifecycle: PageLifecycle = {
    onHide(callback) {
      hides.add(callback)
      return () => hides.delete(callback)
    },
    blockClose: () => () => undefined,
  }
  return { lifecycle, hide: () => hides.forEach((callback) => callback()) }
}

async function world(storage: PendingEditStorage = createMemoryPendingEditStorage()) {
  const repository = new InMemoryCVRepository({ context })
  const cv = createCV({ now: CREATED, locale: 'en-GB', newId: sequentialIds('cv') })
  await repository.save(cv)
  const pendingEdits = createPendingEditStore(storage, context)
  const changes = createLocalChangeFeed()

  /** One page with the editor of the CV. */
  async function openPage(sessionRepository: EditorRepository = repository) {
    const loaded = (await repository.get(cv.id))!
    const page = fakeLifecycle()
    const hook = renderHook(() =>
      useEditorSession(
        { cv: loaded, repository: sessionRepository, clock, newId: sequentialIds(`s${++tick}`), changes, timers: testTimers, autosaveDelayMs: DELAY },
        { pageLifecycle: page.lifecycle, saveTracker: createSaveTracker(), pendingEdits },
      ),
    )
    return { store: () => hook.result.current, hide: page.hide, close: hook.unmount }
  }

  return { repository, cv, storage, pendingEdits, openPage }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('recoverEdit (the compare rules of a save)', () => {
  const stored = touchCV(createCV({ now: CREATED, locale: 'en-GB', newId: sequentialIds('x') }), '2026-02-01T00:00:00.000Z')
  const mine = rename('Mine')(stored)

  it.each([
    ['no pending edit', null, null],
    ['another CV', { cv: { ...mine, id: 'other' }, baseUpdatedAt: stored.updatedAt, writer: 'w' }, null],
    ['the same content as the stored CV (the save came through)', { cv: stored, baseUpdatedAt: CREATED, writer: 'w' }, null],
    ['changes on the stored version', { cv: mine, baseUpdatedAt: stored.updatedAt, writer: 'w' }, { cv: mine, conflict: false }],
    ['changes on an older version', { cv: mine, baseUpdatedAt: CREATED, writer: 'w' }, { cv: mine, conflict: true }],
  ])('%s', (_name, pending, expected) => {
    expect(recoverEdit(stored, pending)).toEqual(expected)
  })
})

describe('unsaved changes when the page goes away', () => {
  it('an edit, then hide, then the page is gone before the save settles: the next open has the edit and saves it', async () => {
    const { openPage, repository, cv, storage } = await world()
    const first = await openPage(pageGoneRepository(repository))
    act(() => void first.store().edit(rename('Typed just before close')))
    await vi.advanceTimersByTimeAsync(100)
    first.hide()
    // The page is gone: no cleanup runs, the save never settles.
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('')

    const next = await openPage()
    expect(next.store().state.get().cv.contactDetails.name).toBe('Typed just before close')
    expect(next.store().state.get().saveStatus).toEqual({ kind: 'pending' })

    await act(async () => void (await vi.advanceTimersByTimeAsync(DELAY)))
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Typed just before close')
    expect(next.store().state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(storage.getItem(pendingEditKey(cv.id))).toBeNull()
  })

  it('removes the pending edit after the save of the hide is stored (the page stayed)', async () => {
    const { openPage, cv, storage } = await world()
    const page = await openPage()
    act(() => void page.store().edit(rename('Jane')))
    page.hide()
    expect(storage.getItem(pendingEditKey(cv.id))).not.toBeNull()

    await act(async () => void (await vi.advanceTimersByTimeAsync(0)))

    expect(page.store().state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(storage.getItem(pendingEditKey(cv.id))).toBeNull()
  })

  it('writes nothing ahead when there are no unsaved changes', async () => {
    const { openPage, storage } = await world()
    const page = await openPage()
    page.hide()
    expect((storage as ReturnType<typeof createMemoryPendingEditStorage>).size).toBe(0)
  })

  it('a recovered edit never overwrites a newer stored CV: it opens as a conflict', async () => {
    const { openPage, repository, cv, storage } = await world()
    const first = await openPage(pageGoneRepository(repository))
    act(() => void first.store().edit(rename('From the closed page')))
    first.hide()
    // Later, another tab stores a newer version.
    const newer = touchCV(rename('Newer in another tab')((await repository.get(cv.id))!), '2026-06-01T00:00:00.000Z')
    await repository.save(newer)

    const next = await openPage()
    expect(next.store().state.get().saveStatus).toEqual({ kind: 'conflict' })
    expect(next.store().state.get().cv.contactDetails.name).toBe('From the closed page')
    await act(async () => void (await vi.advanceTimersByTimeAsync(DELAY * 3)))
    expect(await repository.get(cv.id)).toEqual(newer)

    // "Use the saved version": nothing is written, and the pending edit is removed.
    await act(async () => void (await next.store().resolveConflict('use-saved')))
    expect(await repository.get(cv.id)).toEqual(newer)
    expect(next.store().state.get().cv.contactDetails.name).toBe('Newer in another tab')
    expect(storage.getItem(pendingEditKey(cv.id))).toBeNull()
  })

  it('"Keep my version" of a recovered conflict stores it and removes the pending edit', async () => {
    const { openPage, repository, cv, storage } = await world()
    const first = await openPage(pageGoneRepository(repository))
    act(() => void first.store().edit(rename('Mine')))
    first.hide()
    await repository.save(touchCV(rename('Theirs')((await repository.get(cv.id))!), '2026-06-01T00:00:00.000Z'))

    const next = await openPage()
    await act(async () => void expect(await next.store().resolveConflict('keep-mine')).toBe('kept-mine'))

    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Mine')
    expect(storage.getItem(pendingEditKey(cv.id))).toBeNull()
  })

  it('removes a pending edit whose content is already stored (the save came through after the write-ahead)', async () => {
    const { openPage, repository, cv, storage, pendingEdits } = await world()
    const stored = (await repository.get(cv.id))!
    pendingEdits.write({ cv: stored, baseUpdatedAt: '2025-01-01T00:00:00.000Z', writer: 'old-page' })

    const next = await openPage()

    expect(next.store().state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(storage.getItem(pendingEditKey(cv.id))).toBeNull()
  })

  it('when the storage is full, the hide still saves and the editor keeps working', async () => {
    const full: PendingEditStorage = {
      ...createMemoryPendingEditStorage(),
      setItem: () => {
        throw new DOMException('The quota has been exceeded.', 'QuotaExceededError')
      },
    }
    const { openPage, repository, cv } = await world(full)
    const page = await openPage()
    act(() => void page.store().edit(rename('A photo CV')))

    expect(() => page.hide()).not.toThrow()
    await act(async () => void (await vi.advanceTimersByTimeAsync(0)))
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('A photo CV')

    act(() => void page.store().edit(rename('Still editable')))
    await act(async () => void (await vi.advanceTimersByTimeAsync(DELAY)))
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Still editable')
  })
})

describe('createPendingEditJournal', () => {
  it('does not remove the pending edit that another tab wrote', () => {
    const storage = createMemoryPendingEditStorage()
    const pendingEdits = createPendingEditStore(storage, context)
    const cv = createCV({ now: CREATED, locale: 'en-GB', newId: sequentialIds('j') })
    const tabA = createPendingEditJournal({ pendingEdits, cvId: cv.id, writer: 'tab-a' })
    const tabB = createPendingEditJournal({ pendingEdits, cvId: cv.id, writer: 'tab-b' })

    tabA.keep({ cv: rename('A')(cv), baseUpdatedAt: cv.updatedAt })
    tabB.keep({ cv: rename('B')(cv), baseUpdatedAt: cv.updatedAt })
    tabA.release()

    expect(pendingEdits.read(cv.id)?.cv.contactDetails.name).toBe('B')
  })
})
