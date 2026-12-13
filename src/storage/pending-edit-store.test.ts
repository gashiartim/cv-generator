import { describe, expect, it } from 'vitest'
import { createMemoryPendingEditStorage, createPendingEditStore, type PendingEditStorage } from '~/storage/pending-edit-store'
import { exampleCV, testStoredContext } from '~/storage/testing/fixtures'

const BASE = '2026-03-01T09:00:00.000Z'

function setup(storage: PendingEditStorage = createMemoryPendingEditStorage()) {
  let tick = 0
  let revision = 0
  const context = {
    ...testStoredContext(),
    now: () => new Date(Date.UTC(2026, 3, 1, 0, 0, 0, ++tick)).toISOString(),
    newId: () => `rev-${++revision}`,
  }
  return { storage, pending: createPendingEditStore(storage, context) }
}

describe('createPendingEditStore', () => {
  it('reads back what it wrote', () => {
    const { pending } = setup()
    const cv = exampleCV({ name: 'Unsaved name' })

    expect(pending.write({ cv, baseUpdatedAt: BASE, writer: 'tab-1' })).toBe(true)

    expect(pending.list(cv.id)).toEqual([
      { cv, baseUpdatedAt: BASE, writer: 'tab-1', revision: 'rev-1', writtenAt: '2026-04-01T00:00:00.001Z' },
    ])
  })

  it('gives an empty list when there is no pending edit', () => {
    expect(setup().pending.list('nothing')).toEqual([])
  })

  it('keeps one pending edit per CV and session: a session replaces only its own', () => {
    const { pending } = setup()
    const cv = exampleCV()
    pending.write({ cv: { ...cv, name: 'B' }, baseUpdatedAt: BASE, writer: 'tab-b' })
    pending.write({ cv: { ...cv, name: 'A' }, baseUpdatedAt: BASE, writer: 'tab-a' })
    pending.write({ cv: { ...cv, name: 'A2' }, baseUpdatedAt: BASE, writer: 'tab-a' })

    // The most recently written first.
    expect(pending.list(cv.id).map((edit) => [edit.writer, edit.cv.name])).toEqual([
      ['tab-a', 'A2'],
      ['tab-b', 'B'],
    ])
  })

  it('lists only the pending edits of that CV, also when one id starts with the other', () => {
    const { pending } = setup()
    pending.write({ cv: { ...exampleCV(), id: 'cv' }, baseUpdatedAt: BASE, writer: 'w' })
    pending.write({ cv: { ...exampleCV(), id: 'cv:2' }, baseUpdatedAt: BASE, writer: 'w' })
    pending.write({ cv: { ...exampleCV(), id: 'cv2' }, baseUpdatedAt: BASE, writer: 'w' })

    expect(pending.list('cv').map((edit) => edit.cv.id)).toEqual(['cv'])
  })

  it('leaves out broken data, and never throws', () => {
    const { storage, pending } = setup()
    pending.write({ cv: { ...exampleCV(), id: 'a' }, baseUpdatedAt: BASE, writer: 'good' })
    storage.setItem('craftcv:pending-edit:a:w1', '{not json')
    storage.setItem('craftcv:pending-edit:a:w2', JSON.stringify({ baseUpdatedAt: BASE, writer: 'w2', cv: { schemaVersion: 999 } }))
    storage.setItem('craftcv:pending-edit:a:w3', JSON.stringify({ writer: 'w3', cv: { ...exampleCV(), id: 'a' } }))

    expect(pending.list('a').map((edit) => edit.writer)).toEqual(['good'])
  })

  it('returns false when the storage is full, and keeps working', () => {
    const full: PendingEditStorage = {
      ...createMemoryPendingEditStorage(),
      setItem: () => {
        throw new DOMException('The quota has been exceeded.', 'QuotaExceededError')
      },
    }
    const { pending } = setup(full)
    const cv = exampleCV()

    expect(pending.write({ cv, baseUpdatedAt: BASE, writer: 'tab-1' })).toBe(false)
    expect(pending.list(cv.id)).toEqual([])
  })

  it('never throws when the storage is blocked', () => {
    const blocked = (): never => {
      throw new DOMException('Blocked', 'SecurityError')
    }
    const storage: PendingEditStorage = {
      getItem: blocked,
      setItem: blocked,
      removeItem: blocked,
      key: blocked,
      get length(): number {
        return blocked()
      },
    }
    const { pending } = setup(storage)

    expect(pending.write({ cv: exampleCV(), baseUpdatedAt: BASE, writer: 'w' })).toBe(false)
    expect(pending.list('x')).toEqual([])
    expect(() => pending.remove('x', 'w')).not.toThrow()
    expect(() => pending.discard('x')).not.toThrow()
  })

  it('removes the pending edit of one session only', () => {
    const { pending } = setup()
    const cv = exampleCV()
    pending.write({ cv: { ...cv, name: 'A' }, baseUpdatedAt: BASE, writer: 'tab-a' })
    pending.write({ cv: { ...cv, name: 'B' }, baseUpdatedAt: BASE, writer: 'tab-b' })

    pending.remove(cv.id, 'tab-a')

    expect(pending.list(cv.id).map((edit) => edit.cv.name)).toEqual(['B'])
  })

  it('with a revision, removes the pending edit only when the session did not write it again', () => {
    const { pending } = setup()
    const cv = exampleCV()
    pending.write({ cv, baseUpdatedAt: BASE, writer: 'tab-b' })
    const [read] = pending.list(cv.id)
    pending.write({ cv: { ...cv, name: 'Newer' }, baseUpdatedAt: BASE, writer: 'tab-b' })

    pending.remove(cv.id, 'tab-b', read!.revision)
    expect(pending.list(cv.id).map((edit) => edit.cv.name)).toEqual(['Newer'])

    pending.remove(cv.id, 'tab-b', pending.list(cv.id)[0]!.revision)
    expect(pending.list(cv.id)).toEqual([])
  })

  it('discard removes all pending edits of the CV (also unreadable ones), and no other', () => {
    const { storage, pending } = setup()
    pending.write({ cv: { ...exampleCV(), id: 'gone' }, baseUpdatedAt: BASE, writer: 'a' })
    pending.write({ cv: { ...exampleCV(), id: 'gone' }, baseUpdatedAt: BASE, writer: 'b' })
    storage.setItem('craftcv:pending-edit:gone:c', '{not json')
    pending.write({ cv: { ...exampleCV(), id: 'kept' }, baseUpdatedAt: BASE, writer: 'a' })

    pending.discard('gone')

    expect(pending.list('gone')).toEqual([])
    expect(storage.getItem('craftcv:pending-edit:gone:c')).toBeNull()
    expect(pending.list('kept')).toHaveLength(1)
  })
})
