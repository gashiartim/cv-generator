import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { testTimers } from '~/app/testing/test-services'
import { createCV, markBackedUp, touchCV, updateContactDetails, type CV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { AUTOSAVE_DELAY_MS, createEditorStore, type EditorRepository } from '~/editor/state/editor-store'
import { createLocalChangeFeed } from '~/session-ports'
import { InMemoryCVRepository } from '~/storage'

/** The findings of the data-safety review of the editor store. */

const CREATED = '2026-01-01T00:00:00.000Z'
const rename = (name: string) => (cv: CV) => updateContactDetails(cv, { name })

async function setup(wrap: (repository: InMemoryCVRepository) => EditorRepository = (repository) => repository) {
  const ids = sequentialIds('cv')
  const cv = createCV({ now: CREATED, locale: 'en-GB', newId: ids })
  const repository = new InMemoryCVRepository({ context: { now: () => CREATED, newId: ids, locale: 'en-GB' } })
  await repository.save(cv)
  let tick = 0
  const clock = { now: () => new Date(Date.UTC(2026, 1, 1, 0, 0, ++tick)).toISOString() }
  const changes = createLocalChangeFeed()
  const store = createEditorStore({ cv, repository: wrap(repository), clock, newId: sequentialIds('n'), changes, timers: testTimers })
  store.connect()
  return { cv, repository, store, changes }
}

/** Another tab saves a newer version, then this session changes the CV: a conflict. */
async function inConflict(context: Awaited<ReturnType<typeof setup>>) {
  const { cv, repository, store } = context
  await repository.save(touchCV(rename('Other tab')(cv), '2026-01-15T00:00:00.000Z'))
  store.edit(rename('Mine'))
  await store.flush()
  expect(store.state.get().saveStatus).toEqual({ kind: 'conflict' })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('a backup time that another writer stored', () => {
  it('is kept by the next autosave of the editor', async () => {
    const { cv, repository, store } = await setup()
    store.edit(rename('Jane'))
    await store.flush()
    // An export (in this tab or in the CV list) stores the backup time with the same updatedAt.
    const stored = (await repository.get(cv.id))!
    expect(await repository.saveIfUnchanged(markBackedUp(stored, '2026-03-01T00:00:00.000Z'), stored.updatedAt)).toBe('saved')

    store.edit(rename('Jane D'))
    await store.flush()

    const after = (await repository.get(cv.id))!
    expect(after.contactDetails.name).toBe('Jane D')
    expect(after.lastBackupAt).toBe('2026-03-01T00:00:00.000Z')
  })
})

describe('resolveConflict', () => {
  it('a double click on "Keep my version" saves one time and ends the conflict', async () => {
    const context = await setup()
    await inConflict(context)
    const { store, repository, cv } = context

    const [first, second] = await Promise.all([store.resolveConflict('keep-mine'), store.resolveConflict('keep-mine')])

    expect([first, second]).toEqual(['kept-mine', 'kept-mine'])
    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(store.unsavedEdit()).toBeNull()
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Mine')
  })

  it('"Keep my version" then "Use the other version" while the first runs: the first choice wins', async () => {
    const context = await setup()
    await inConflict(context)
    const { store, repository, cv } = context

    const [first, second] = await Promise.all([store.resolveConflict('keep-mine'), store.resolveConflict('use-saved')])

    expect([first, second]).toEqual(['kept-mine', 'kept-mine'])
    expect(store.state.get().cv.contactDetails.name).toBe('Mine')
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Mine')
  })

  it('shows "saving" while "Keep my version" runs', async () => {
    const context = await setup()
    await inConflict(context)
    const running = context.store.resolveConflict('keep-mine')
    expect(context.store.state.get().saveStatus).toEqual({ kind: 'saving' })
    await running
  })

  it('a deleted CV: "Keep my version" stores it again with insert only', async () => {
    const context = await setup()
    await inConflict(context)
    const { store, repository, cv } = context
    await repository.delete(cv.id)

    expect(await store.resolveConflict('keep-mine')).toBe('kept-mine')
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Mine')
  })

  it('a deleted CV that an undo or an import stores again in between is never replaced: a new conflict', async () => {
    let between: (() => Promise<unknown>) | null = null
    const context = await setup((repository) => ({
      get: (id) => repository.get(id),
      create: (cv) => repository.create(cv),
      recordIds: () => repository.recordIds(),
      async saveIfUnchanged(cv, expected) {
        const result = await repository.saveIfUnchanged(cv, expected)
        await between?.()
        return result
      },
    }))
    await inConflict(context)
    const { store, repository, cv } = context
    const removed = (await repository.delete(cv.id))!
    // The CV list undo (or an import of a Backup file with this id) lands after the compare-and-save.
    between = () => repository.create(touchCV(rename('Restored by undo')(removed), '2026-01-20T00:00:00.000Z'))

    expect(await store.resolveConflict('keep-mine')).toBe('conflict')
    between = null
    expect(store.state.get().saveStatus).toEqual({ kind: 'conflict' })
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Restored by undo')
    expect(store.unsavedEdit()?.cv.contactDetails.name).toBe('Mine')
  })
})

describe('a save that finds another version', () => {
  it('with the same content (the save of a closed page came through): no conflict', async () => {
    const { cv, repository, store } = await setup()
    // The pending edit of the earlier page is recovered while that page's save commits.
    await repository.save(touchCV(rename('Same')(cv), '2026-01-10T00:00:00.000Z'))
    store.edit(rename('Same'))
    await store.flush()

    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
    expect(store.unsavedEdit()).toBeNull()
    store.edit(rename('Next'))
    await store.flush()
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Next')
  })

  it('with no stored CV (deleted): the other version is unavailable', async () => {
    const { cv, repository, store } = await setup()
    await repository.delete(cv.id)
    store.edit(rename('Mine'))
    await store.flush()

    expect(store.state.get().saveStatus).toEqual({ kind: 'unavailable' })
    expect(await store.resolveConflict('keep-mine')).toBe('kept-mine')
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Mine')
  })

  it('a delete notice with no unsaved changes: the session tells the user (deleted), a change then is not stored', async () => {
    const { cv, repository, store, changes } = await setup()
    const removed = (await repository.delete(cv.id))!
    changes.publish({ cvId: cv.id, updatedAt: removed.updatedAt, deleted: true })
    await vi.advanceTimersByTimeAsync(0)
    expect(store.state.get().saveStatus).toEqual({ kind: 'deleted' })

    store.edit(rename('After'))
    await vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY_MS)
    expect(store.state.get().saveStatus).toEqual({ kind: 'unavailable' })
    expect(await repository.get(cv.id)).toBeNull()
    expect(await store.resolveConflict('keep-mine')).toBe('kept-mine')
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('After')
  })

  it('a deleted CV that is stored again (undo in the CV list) opens again', async () => {
    const { cv, repository, store, changes } = await setup()
    const removed = (await repository.delete(cv.id))!
    changes.publish({ cvId: cv.id, updatedAt: removed.updatedAt, deleted: true })
    await vi.advanceTimersByTimeAsync(0)
    await repository.create(removed)
    changes.publish({ cvId: cv.id, updatedAt: removed.updatedAt })
    await vi.advanceTimersByTimeAsync(0)

    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
    store.edit(rename('Back'))
    await store.flush()
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Back')
  })

  it('a delete notice while this session has unsaved changes: unavailable at once', async () => {
    const { cv, repository, store, changes } = await setup()
    store.edit(rename('Mine'))
    const removed = (await repository.delete(cv.id))!
    changes.publish({ cvId: cv.id, updatedAt: removed.updatedAt, deleted: true })
    await vi.advanceTimersByTimeAsync(0)

    expect(store.state.get().saveStatus).toEqual({ kind: 'unavailable' })
  })
})
