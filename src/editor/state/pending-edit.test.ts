// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { testTimers } from '~/app/testing/test-services'
import { createCV, CURRENT_SCHEMA_VERSION, touchCV, updateContactDetails, type CV } from '~/cv'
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
    recordIds: () => repository.recordIds(),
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

  return { repository, cv, storage, pendingEdits, changes, openPage }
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

describe('a recovered pending edit that the session wrote ahead again', () => {
  it('is not recovered a second time after the newer one is stored (no stale conflict)', () => {
    const pendingEdits = createPendingEditStore(createMemoryPendingEditStorage(), context)
    const cv = createCV({ now: CREATED, locale: 'en-GB', newId: sequentialIds('stale') })
    const page = (writer: string) => createPendingEditJournal({ pendingEdits, cvId: cv.id, writer })
    page('p1').keep({ cv: rename('A')(cv), baseUpdatedAt: cv.updatedAt })
    const p2 = page('p2')
    expect(p2.recover(cv)?.cv.contactDetails.name).toBe('A')
    p2.keep({ cv: rename('AB')(cv), baseUpdatedAt: cv.updatedAt })
    const p3 = page('p3')
    expect(p3.recover(cv)?.cv.contactDetails.name).toBe('AB')
    const stored = touchCV(rename('AB')(cv), '2026-02-01T00:00:00.000Z')
    p3.release()
    expect(page('p4').recover(stored)).toBeNull()
    expect(pendingEdits.list(cv.id)).toEqual([])
  })
})

/**
 * The life of pending edits, step by step (written, recovered, superseded,
 * saved, discarded), with the page ended after any step. A page that ends
 * runs no more code; its pending edit stays. Each row gives the pending
 * edits that are left and what the next editor opens with. The rule: no
 * pending edit stays whose content a newer pending edit or a save carries.
 */
describe('the pending-edit lifecycle (table)', () => {
  const base = createCV({ now: CREATED, locale: 'en-GB', newId: sequentialIds('life') })

  function harness(storage: PendingEditStorage = createMemoryPendingEditStorage()) {
    const pendingEdits = createPendingEditStore(storage, context)
    let stored = base
    let saves = 0
    return {
      pendingEdits,
      stored: () => stored,
      /** A new page opens the editor: it recovers, and returns its journal and the CV it shows. */
      open(writer: string) {
        const journal = createPendingEditJournal({ pendingEdits, cvId: base.id, writer })
        const recovered = journal.recover(stored)
        return { journal, shown: recovered?.cv ?? stored, recovered }
      },
      /** The save of a session is committed (the repository has its content). */
      save(cv: CV) {
        stored = touchCV(cv, `2026-03-01T00:00:00.${String(++saves).padStart(3, '0')}Z`)
      },
      /** What is left, by CV name. */
      left: () => pendingEdits.list(base.id).map((edit) => edit.cv.contactDetails.name).sort(),
    }
  }

  type Result = { left: string[]; next: { name: string; conflict: boolean } | null }
  const outcome = (world: ReturnType<typeof harness>): Result => {
    const next = world.open('next').recovered
    return { left: world.left(), next: next && { name: next.cv.contactDetails.name, conflict: next.conflict } }
  }

  const rows: Array<[string, (world: ReturnType<typeof harness>) => void, Result]> = [
    [
      'written, page ends before the save',
      (w) => w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt }),
      { left: ['A'], next: { name: 'A', conflict: false } },
    ],
    [
      'written, save committed, released',
      (w) => {
        const p1 = w.open('p1')
        p1.journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        w.save(rename('A')(base))
        p1.journal.release()
      },
      { left: [], next: null },
    ],
    [
      'written, save committed, page ends before the release',
      (w) => {
        w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        w.save(rename('A')(base))
      },
      // Same content as the stored CV: removed when the next editor opens.
      { left: [], next: null },
    ],
    [
      'recovered, page ends before anything else',
      (w) => {
        w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        w.open('p2')
      },
      { left: ['A'], next: { name: 'A', conflict: false } },
    ],
    [
      'recovered, saved, released',
      (w) => {
        w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        const p2 = w.open('p2')
        w.save(p2.shown)
        p2.journal.release()
      },
      { left: [], next: null },
    ],
    [
      'recovered, superseded (typed and written ahead), page ends',
      (w) => {
        w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        w.open('p2').journal.keep({ cv: rename('AB')(base), baseUpdatedAt: base.updatedAt })
      },
      { left: ['AB'], next: { name: 'AB', conflict: false } },
    ],
    [
      'recovered, superseded, page ends; the next page saves and releases (the review case)',
      (w) => {
        w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        w.open('p2').journal.keep({ cv: rename('AB')(base), baseUpdatedAt: base.updatedAt })
        const p3 = w.open('p3')
        w.save(p3.shown)
        p3.journal.release()
      },
      { left: [], next: null },
    ],
    [
      'three pages in a chain, each one ends after its write-ahead',
      (w) => {
        w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        w.open('p2').journal.keep({ cv: rename('AB')(base), baseUpdatedAt: base.updatedAt })
        w.open('p3').journal.keep({ cv: rename('ABC')(base), baseUpdatedAt: base.updatedAt })
      },
      { left: ['ABC'], next: { name: 'ABC', conflict: false } },
    ],
    [
      'recovered as a conflict, discarded ("Use the other version")',
      (w) => {
        w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        w.save(rename('Other tab')(base))
        const p2 = w.open('p2')
        expect(p2.recovered?.conflict).toBe(true)
        p2.journal.release()
      },
      { left: [], next: null },
    ],
    [
      'recovered as a conflict, superseded, page ends: the conflict stays, with the newest content',
      (w) => {
        w.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
        w.save(rename('Other tab')(base))
        w.open('p2').journal.keep({ cv: rename('AB')(base), baseUpdatedAt: base.updatedAt })
      },
      { left: ['AB'], next: { name: 'AB', conflict: true } },
    ],
    [
      'recovered from a live tab, the live tab writes again, the recovering page writes ahead: both newer edits stay',
      (w) => {
        const live = w.open('live')
        live.journal.keep({ cv: rename('Live 1')(base), baseUpdatedAt: base.updatedAt })
        const other = w.open('other')
        live.journal.keep({ cv: rename('Live 2')(base), baseUpdatedAt: base.updatedAt })
        other.journal.keep({ cv: rename('Other')(base), baseUpdatedAt: base.updatedAt })
      },
      { left: ['Live 2', 'Other'], next: { name: 'Other', conflict: false } },
    ],
    [
      'two pages ended with their own edits (never carried by each other): the older one is offered after the newer one is saved',
      (w) => {
        // Two tabs, both opened before either one wrote ahead.
        const x = w.open('x')
        const y = w.open('y')
        x.journal.keep({ cv: rename('X')(base), baseUpdatedAt: base.updatedAt })
        y.journal.keep({ cv: rename('Y')(base), baseUpdatedAt: base.updatedAt })
        const p3 = w.open('p3')
        expect(p3.shown.contactDetails.name).toBe('Y')
        w.save(p3.shown)
        p3.journal.release()
      },
      { left: ['X'], next: { name: 'X', conflict: true } },
    ],
  ]

  it.each(rows)('%s', (_name, steps, expected) => {
    const world = harness()
    steps(world)
    expect(outcome(world)).toEqual(expected)
  })

  it('a write-ahead that the storage refuses keeps the recovered pending edit (nothing carries it)', () => {
    let full = false
    const memory = createMemoryPendingEditStorage()
    const storage: PendingEditStorage = {
      ...memory,
      key: memory.key,
      get length() {
        return memory.length
      },
      setItem: (key, value) => {
        if (full) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError')
        memory.setItem(key, value)
      },
    }
    const world = harness(storage)
    world.open('p1').journal.keep({ cv: rename('A')(base), baseUpdatedAt: base.updatedAt })
    full = true
    expect(world.open('p2').journal.keep({ cv: rename('AB')(base), baseUpdatedAt: base.updatedAt })).toBe(false)
    expect(outcome(world)).toEqual({ left: ['A'], next: { name: 'A', conflict: false } })
  })
})

describe('unsaved changes of a CV that is deleted while the editor is open', () => {
  it('are kept only in memory: no write-ahead after the delete, and "Keep my version" stores the CV again', async () => {
    const { openPage, repository, cv, pendingEdits, changes } = await world()
    const page = await openPage()
    act(() => void page.store().edit(rename('Typed before the delete')))
    // Before the autosave, the CV list deletes the CV (and its pending edits) and tells the other sessions.
    await act(async () => {
      const removed = (await repository.delete(cv.id))!
      pendingEdits.discard(cv.id)
      changes.publish({ cvId: cv.id, updatedAt: removed.updatedAt, deleted: true })
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(page.store().state.get().saveStatus).toEqual({ kind: 'unavailable' })

    act(() => void page.store().edit(rename('Typed after the delete')))
    page.hide()
    expect(pendingEdits.list(cv.id)).toEqual([])
    expect(await repository.get(cv.id)).toBeNull()

    await act(async () => void expect(await page.store().resolveConflict('keep-mine')).toBe('kept-mine'))
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Typed after the delete')
    act(() => void page.store().edit(rename('Stored again')))
    page.hide()
    expect(pendingEdits.list(cv.id).map((edit) => edit.cv.contactDetails.name)).toEqual(['Stored again'])
  })

  it('a save that finds the CV deleted (no delete notice) removes the pending edit that the hide wrote', async () => {
    const { openPage, repository, cv, pendingEdits } = await world()
    const page = await openPage()
    act(() => void page.store().edit(rename('Mine')))
    await repository.delete(cv.id)
    page.hide()
    expect(pendingEdits.list(cv.id)).toHaveLength(1)

    await act(async () => void (await vi.advanceTimersByTimeAsync(0)))

    expect(page.store().state.get().saveStatus).toEqual({ kind: 'unavailable' })
    expect(pendingEdits.list(cv.id)).toEqual([])
    expect(page.store().state.get().cv.contactDetails.name).toBe('Mine')
  })

  it('a CV of a newer version keeps the pending edit (that version can recover it)', async () => {
    const { openPage, repository, cv, pendingEdits } = await world()
    const page = await openPage()
    act(() => void page.store().edit(rename('Mine')))
    // A newer version of the app stores the CV in a shape this version cannot read.
    const records = (repository as unknown as { records: Map<string, unknown> }).records
    records.set(cv.id, { id: cv.id, schemaVersion: CURRENT_SCHEMA_VERSION + 1 })
    await act(async () => void (await vi.advanceTimersByTimeAsync(DELAY)))
    expect(page.store().state.get().saveStatus).toEqual({ kind: 'conflict' })
    await act(async () => void expect(await page.store().resolveConflict('use-saved')).toBe('newer-version'))

    page.hide()

    expect(pendingEdits.list(cv.id).map((edit) => edit.cv.contactDetails.name)).toEqual(['Mine'])
  })
})
