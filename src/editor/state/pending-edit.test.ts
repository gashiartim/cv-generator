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
    create: (cv) => repository.create(cv),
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
    const { openPage, repository, cv, pendingEdits } = await world()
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
    expect(pendingEdits.list(cv.id)).toEqual([])
  })

  it('removes the pending edit after the save of the hide is stored (the page stayed)', async () => {
    const { openPage, cv, pendingEdits } = await world()
    const page = await openPage()
    act(() => void page.store().edit(rename('Jane')))
    page.hide()
    expect(pendingEdits.list(cv.id)).toHaveLength(1)

    await act(async () => void (await vi.advanceTimersByTimeAsync(0)))

    expect(page.store().state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(pendingEdits.list(cv.id)).toEqual([])
  })

  it('writes nothing ahead when there are no unsaved changes', async () => {
    const { openPage, storage } = await world()
    const page = await openPage()
    page.hide()
    expect((storage as ReturnType<typeof createMemoryPendingEditStorage>).size).toBe(0)
  })

  it('a recovered edit never overwrites a newer stored CV: it opens as a conflict', async () => {
    const { openPage, repository, cv, pendingEdits } = await world()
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
    expect(pendingEdits.list(cv.id)).toEqual([])
  })

  it('"Keep my version" of a recovered conflict stores it and removes the pending edit', async () => {
    const { openPage, repository, cv, pendingEdits } = await world()
    const first = await openPage(pageGoneRepository(repository))
    act(() => void first.store().edit(rename('Mine')))
    first.hide()
    await repository.save(touchCV(rename('Theirs')((await repository.get(cv.id))!), '2026-06-01T00:00:00.000Z'))

    const next = await openPage()
    await act(async () => void expect(await next.store().resolveConflict('keep-mine')).toBe('kept-mine'))

    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Mine')
    expect(pendingEdits.list(cv.id)).toEqual([])
  })

  it('removes a pending edit whose content is already stored (the save came through after the write-ahead)', async () => {
    const { openPage, repository, cv, pendingEdits } = await world()
    const stored = (await repository.get(cv.id))!
    pendingEdits.write({ cv: stored, baseUpdatedAt: '2025-01-01T00:00:00.000Z', writer: 'old-page' })

    const next = await openPage()

    expect(next.store().state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(pendingEdits.list(cv.id)).toEqual([])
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

describe('several sessions of one CV (one pending edit per session)', () => {
  it('two tabs: the save of one tab never removes the unsaved changes that the other tab wrote ahead', async () => {
    const { openPage, cv, pendingEdits } = await world()
    const tabA = await openPage()
    const tabB = await openPage()
    act(() => void tabB.store().edit(rename('B in a conflict')))
    act(() => void tabA.store().edit(rename('A')))
    await act(async () => void (await tabA.store().flush()))
    expect(tabB.store().state.get().saveStatus).toEqual({ kind: 'conflict' })
    tabB.hide()

    act(() => void tabA.store().edit(rename('A again')))
    tabA.hide()
    await act(async () => void (await vi.advanceTimersByTimeAsync(0)))
    expect(tabA.store().state.get().saveStatus).toEqual({ kind: 'saved' })
    // Tab B is discarded by the browser: no event, no cleanup.

    expect(pendingEdits.list(cv.id).map((edit) => edit.cv.contactDetails.name)).toEqual(['B in a conflict'])
    const next = await openPage()
    expect(next.store().state.get().saveStatus).toEqual({ kind: 'conflict' })
    expect(next.store().state.get().cv.contactDetails.name).toBe('B in a conflict')
  })

  it('three tabs: each unsaved edit is recovered in turn, the newest first, and removed only after the user chose', async () => {
    const { openPage, repository, cv, pendingEdits } = await world()
    const tabA = await openPage()
    const tabB = await openPage()
    const tabC = await openPage()
    act(() => void tabB.store().edit(rename('B')))
    act(() => void tabC.store().edit(rename('C')))
    act(() => void tabA.store().edit(rename('A')))
    await act(async () => void (await tabA.store().flush()))
    tabB.hide()
    tabC.hide()
    // Tabs B and C are discarded; tab A is closed.
    tabA.close()
    await act(async () => void (await vi.advanceTimersByTimeAsync(0)))
    expect(pendingEdits.list(cv.id)).toHaveLength(2)

    const first = await openPage()
    expect(first.store().state.get().cv.contactDetails.name).toBe('C')
    await act(async () => void expect(await first.store().resolveConflict('keep-mine')).toBe('kept-mine'))
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('C')
    expect(pendingEdits.list(cv.id).map((edit) => edit.cv.contactDetails.name)).toEqual(['B'])
    first.close()
    await act(async () => void (await vi.advanceTimersByTimeAsync(0)))

    const second = await openPage()
    expect(second.store().state.get().saveStatus).toEqual({ kind: 'conflict' })
    expect(second.store().state.get().cv.contactDetails.name).toBe('B')
    await act(async () => void (await second.store().resolveConflict('use-saved')))
    expect(pendingEdits.list(cv.id)).toEqual([])
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('C')
  })
})

describe('createPendingEditJournal', () => {
  const cv = createCV({ now: CREATED, locale: 'en-GB', newId: sequentialIds('j') })

  function journals() {
    const pendingEdits = createPendingEditStore(createMemoryPendingEditStorage(), context)
    const journal = (writer: string) => createPendingEditJournal({ pendingEdits, cvId: cv.id, writer })
    return { pendingEdits, journal }
  }

  it('does not remove the pending edit that another tab wrote', () => {
    const { pendingEdits, journal } = journals()
    const tabA = journal('tab-a')
    const tabB = journal('tab-b')

    tabA.keep({ cv: rename('A')(cv), baseUpdatedAt: cv.updatedAt })
    tabB.keep({ cv: rename('B')(cv), baseUpdatedAt: cv.updatedAt })
    tabA.release()

    expect(pendingEdits.list(cv.id).map((edit) => edit.cv.contactDetails.name)).toEqual(['B'])
  })

  it('a later write of one tab does not replace the pending edit of another tab', () => {
    const { pendingEdits, journal } = journals()
    const tabA = journal('tab-a')
    const tabB = journal('tab-b')

    tabB.keep({ cv: rename('B edit')(cv), baseUpdatedAt: cv.updatedAt })
    tabA.keep({ cv: rename('A edit')(cv), baseUpdatedAt: cv.updatedAt })
    tabA.release()

    expect(pendingEdits.list(cv.id).map((edit) => edit.cv.contactDetails.name)).toEqual(['B edit'])
  })

  it('a session that recovered the edit of a live tab does not remove it after that tab wrote it again', () => {
    const { pendingEdits, journal } = journals()
    const live = journal('live')
    live.keep({ cv: rename('First')(cv), baseUpdatedAt: cv.updatedAt })
    const recovering = journal('recovering')
    expect(recovering.recover(cv)?.cv.contactDetails.name).toBe('First')

    live.keep({ cv: rename('Second')(cv), baseUpdatedAt: cv.updatedAt })
    recovering.release()

    expect(pendingEdits.list(cv.id).map((edit) => edit.cv.contactDetails.name)).toEqual(['Second'])
  })

  it('recover removes the pending edits whose content is already stored', () => {
    const { pendingEdits, journal } = journals()
    journal('old-1').keep({ cv, baseUpdatedAt: '2025-01-01T00:00:00.000Z' })
    journal('old-2').keep({ cv: rename('Unsaved')(cv), baseUpdatedAt: cv.updatedAt })

    expect(journal('next').recover(cv)).toEqual({ cv: rename('Unsaved')(cv), conflict: false })
    expect(pendingEdits.list(cv.id).map((edit) => edit.writer)).toEqual(['old-2'])
  })
})
