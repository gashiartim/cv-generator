import { describe, expect, it } from 'vitest'
import { createCV, updateContactDetails, type CV } from '~/cv'
import {
  deleteStoredCV,
  duplicateStoredCV,
  renameStoredCV,
  storeNewCV,
} from '~/cv-list/cv-list-commands'
import { formatChangeDate } from '~/cv-list/format-change-date'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createMemoryPendingEditStorage, createPendingEditStore, InMemoryCVRepository } from '~/storage'

const T1 = '2026-03-01T09:00:00.000Z'
const T2 = '2026-03-02T09:00:00.000Z'
const T3 = '2026-03-03T09:00:00.000Z'

function setup() {
  const newId = sequentialIds('id')
  const repository = new InMemoryCVRepository({ context: { now: () => T1, newId, locale: 'en-GB' } })
  const make = (name: string, now = T1): CV => createCV({ now, newId, name, locale: 'en-GB' })
  const pendingEdits = createPendingEditStore(createMemoryPendingEditStorage(), { now: () => T1, newId, locale: 'en-GB' })
  return { repository, pendingEdits, newId, make }
}

describe('renameStoredCV', () => {
  it('stores the new CV name with a new updatedAt, so the CV comes first in the list', async () => {
    const { repository, make } = setup()
    const cv = make('Frontend')
    await repository.save(cv)
    await repository.save(make('Other', T2))

    const result = await renameStoredCV(repository, cv, '  Frontend – Acme  ', T3)
    expect(result.status).toBe('renamed')
    const [first] = await repository.list()
    expect(first?.id).toBe(cv.id)
    expect(first?.name).toBe('Frontend – Acme')
    expect(first?.updatedAt).toBe(T3)
  })

  it('stores nothing for an empty or the same name', async () => {
    const { repository, make } = setup()
    const cv = make('Frontend')
    await repository.save(cv)
    expect(await renameStoredCV(repository, cv, '   ', T3)).toEqual({ status: 'unchanged' })
    expect(await renameStoredCV(repository, cv, 'Frontend', T3)).toEqual({ status: 'unchanged' })
    expect((await repository.get(cv.id))?.updatedAt).toBe(T1)
  })

  it('never overwrites a change that another tab saved after the list read the CV', async () => {
    const { repository, make } = setup()
    const cv = make('Frontend')
    await repository.save(cv)
    // An editor in another tab saves a change.
    await repository.save({ ...updateContactDetails(cv, { name: 'Jane' }), updatedAt: T2 })

    expect(await renameStoredCV(repository, cv, 'Renamed', T3)).toEqual({ status: 'changed' })
    const stored = await repository.get(cv.id)
    expect(stored?.contactDetails.name).toBe('Jane')
    expect(stored?.name).toBe('Frontend')
  })

  it('tells that the CV was deleted (for example in another tab), and stores nothing', async () => {
    const { repository, make } = setup()
    const cv = make('Frontend')
    expect(await renameStoredCV(repository, cv, 'Renamed', T3)).toEqual({ status: 'missing' })
    expect(await repository.list()).toEqual([])
  })

  it('gives a later updatedAt also when the clock is behind the stored CV', async () => {
    const { repository, make } = setup()
    const cv = make('Frontend', T3)
    await repository.save(cv)
    const result = await renameStoredCV(repository, cv, 'Renamed', T1)
    expect(result.status === 'renamed' && result.cv.updatedAt > T3).toBe(true)
  })
})

describe('duplicateStoredCV', () => {
  it('stores a full, independent copy with new ids and " (copy)" in the name', async () => {
    const { repository, newId, make } = setup()
    const cv = updateContactDetails(make('Frontend'), { name: 'Jane' })
    await repository.save(cv)

    const copy = await duplicateStoredCV(repository, cv, { now: T2, newId })
    expect(copy.name).toBe('Frontend (copy)')
    expect(copy.id).not.toBe(cv.id)
    expect(copy.sections.map((section) => section.id)).not.toEqual(cv.sections.map((section) => section.id))
    expect(copy.contactDetails.name).toBe('Jane')

    const list = await repository.list()
    expect(list.map((item) => item.name)).toEqual(['Frontend (copy)', 'Frontend'])
    // A change to the copy does not change the original.
    await renameStoredCV(repository, copy, 'Backend', T3)
    expect((await repository.get(cv.id))?.name).toBe('Frontend')
  })
})

describe('storeNewCV', () => {
  it('never replaces a stored CV', async () => {
    const { repository, make } = setup()
    const cv = make('First')
    await storeNewCV(repository, cv)
    await expect(storeNewCV(repository, { ...make('Second'), id: cv.id })).rejects.toThrow()
    expect((await repository.get(cv.id))?.name).toBe('First')
  })
})

describe('deleteStoredCV', () => {
  it('removes the CV and returns it, so saving it again restores it with all its content', async () => {
    const { repository, pendingEdits, make } = setup()
    const cv = updateContactDetails(make('Frontend'), { name: 'Jane' })
    await repository.save(cv)

    const removed = await deleteStoredCV({ repository, pendingEdits }, cv.id)
    expect(await repository.list()).toEqual([])
    expect(removed).toEqual(cv)

    await repository.save(removed!)
    expect(await repository.get(cv.id)).toEqual(cv)
  })

  it('gives null for a CV that another tab already deleted', async () => {
    const { repository, pendingEdits } = setup()
    expect(await deleteStoredCV({ repository, pendingEdits }, 'gone')).toBeNull()
  })

  it('removes the unsaved changes that editors of the CV wrote ahead, and no others', async () => {
    const { repository, pendingEdits, make } = setup()
    const cv = make('Frontend')
    const other = make('Other')
    await repository.save(cv)
    await repository.save(other)
    for (const writer of ['tab-a', 'tab-b']) {
      pendingEdits.write({ cv: updateContactDetails(cv, { name: `Unsaved ${writer}` }), baseUpdatedAt: cv.updatedAt, writer })
    }
    pendingEdits.write({ cv: updateContactDetails(other, { name: 'Kept' }), baseUpdatedAt: other.updatedAt, writer: 'tab-a' })

    await deleteStoredCV({ repository, pendingEdits }, cv.id)

    expect(pendingEdits.list(cv.id)).toEqual([])
    expect(pendingEdits.list(other.id)).toHaveLength(1)
  })

  it('removes them also when another tab deleted the CV first', async () => {
    const { repository, pendingEdits, make } = setup()
    const cv = make('Frontend')
    pendingEdits.write({ cv, baseUpdatedAt: cv.updatedAt, writer: 'tab-a' })

    expect(await deleteStoredCV({ repository, pendingEdits }, cv.id)).toBeNull()
    expect(pendingEdits.list(cv.id)).toEqual([])
  })

  it('keeps them when the delete fails', async () => {
    const { pendingEdits, make } = setup()
    const cv = make('Frontend')
    pendingEdits.write({ cv, baseUpdatedAt: cv.updatedAt, writer: 'tab-a' })
    const failing = { delete: () => Promise.reject(new Error('blocked')) }

    await expect(deleteStoredCV({ repository: failing, pendingEdits }, cv.id)).rejects.toThrow('blocked')
    expect(pendingEdits.list(cv.id)).toHaveLength(1)
  })
})

describe('formatChangeDate', () => {
  it('formats the date and time of the last change in the locale', () => {
    expect(formatChangeDate('2026-12-13T14:05:00.000Z', 'en-GB', 'UTC')).toBe('13 Dec 2026, 14:05')
    expect(formatChangeDate('2026-12-13T14:05:00.000Z', 'en-US', 'UTC')).toBe('Dec 13, 2026, 2:05 PM')
  })

  it('gives empty text for a bad timestamp, and falls back for an unknown locale', () => {
    expect(formatChangeDate('not a date', 'en-GB')).toBe('')
    expect(formatChangeDate('2026-12-13T14:05:00.000Z', 'not a locale!')).not.toBe('')
  })
})
