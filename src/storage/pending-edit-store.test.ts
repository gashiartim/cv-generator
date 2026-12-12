import { describe, expect, it } from 'vitest'
import { createMemoryPendingEditStorage, createPendingEditStore, pendingEditKey, type PendingEditStorage } from '~/storage/pending-edit-store'
import { exampleCV, testStoredContext } from '~/storage/testing/fixtures'

const BASE = '2026-03-01T09:00:00.000Z'

function setup(storage: PendingEditStorage = createMemoryPendingEditStorage()) {
  return { storage, pending: createPendingEditStore(storage, testStoredContext()) }
}

describe('createPendingEditStore', () => {
  it('reads back what it wrote', () => {
    const { pending } = setup()
    const cv = exampleCV({ name: 'Unsaved name' })

    expect(pending.write({ cv, baseUpdatedAt: BASE, writer: 'tab-1' })).toBe(true)

    expect(pending.read(cv.id)).toEqual({ cv, baseUpdatedAt: BASE, writer: 'tab-1' })
  })

  it('gives null when there is no pending edit', () => {
    expect(setup().pending.read('nothing')).toBeNull()
  })

  it('gives null for broken data, and never throws', () => {
    const { storage, pending } = setup()
    storage.setItem(pendingEditKey('a'), '{not json')
    storage.setItem(pendingEditKey('b'), JSON.stringify({ baseUpdatedAt: BASE, writer: 'w', cv: { schemaVersion: 999 } }))
    storage.setItem(pendingEditKey('c'), JSON.stringify({ writer: 'w', cv: exampleCV() }))

    expect([pending.read('a'), pending.read('b'), pending.read('c')]).toEqual([null, null, null])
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
    expect(pending.read(cv.id)).toBeNull()
  })

  it('never throws when the storage is blocked', () => {
    const blocked: PendingEditStorage = {
      getItem: () => {
        throw new DOMException('Blocked', 'SecurityError')
      },
      setItem: () => {
        throw new DOMException('Blocked', 'SecurityError')
      },
      removeItem: () => {
        throw new DOMException('Blocked', 'SecurityError')
      },
    }
    const { pending } = setup(blocked)

    expect(pending.write({ cv: exampleCV(), baseUpdatedAt: BASE, writer: 'w' })).toBe(false)
    expect(pending.read('x')).toBeNull()
    expect(() => pending.remove('x', new Set(['w']))).not.toThrow()
  })

  it('removes a pending edit only for one of its writers (another tab may have written it)', () => {
    const { pending } = setup()
    const cv = exampleCV()
    pending.write({ cv, baseUpdatedAt: BASE, writer: 'tab-2' })

    pending.remove(cv.id, new Set(['tab-1']))
    expect(pending.read(cv.id)?.writer).toBe('tab-2')

    pending.remove(cv.id, new Set(['tab-1', 'tab-2']))
    expect(pending.read(cv.id)).toBeNull()
  })
})
