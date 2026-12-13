import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createCV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { requestBrowserPersistentStorage, startBrowserStorage } from '~/storage/browser-storage'

/** The browser globals that the storage edge uses, with spies on the StorageManager. */
function stubBrowser() {
  const persist = vi.fn(async () => true)
  const persisted = vi.fn(async () => false)
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('localStorage', { getItem: () => null, removeItem: () => undefined })
  vi.stubGlobal('navigator', { language: 'en-GB', storage: { persist, persisted } })
  return { persist, persisted }
}

const context = { now: () => '2026-04-01T08:00:00.000Z', newId: () => 'id', locale: 'en-GB' }

describe('browser storage edge', () => {
  let manager: ReturnType<typeof stubBrowser>

  beforeEach(() => {
    manager = stubBrowser()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('starts the storage without asking for persistent storage (no permission prompt on a first visit)', async () => {
    const storage = await startBrowserStorage({ context })

    expect(await storage.repository.list()).toEqual([])
    expect(storage.legacyMove).toEqual({ status: 'no-legacy-data' })
    expect(manager.persist).not.toHaveBeenCalled()
    expect(manager.persisted).not.toHaveBeenCalled()
  })

  it('keeps pending edits in localStorage, and in memory when the browser blocks site data', async () => {
    const items = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
      key: (index: number) => Array.from(items.keys())[index] ?? null,
      get length() {
        return items.size
      },
    })
    const { pendingEdits } = await startBrowserStorage({ context })
    const cv = createCV({ now: context.now(), newId: sequentialIds('cv') })
    expect(pendingEdits.write({ cv, baseUpdatedAt: cv.updatedAt, writer: 'tab' })).toBe(true)
    expect(items.size).toBe(1)

    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    const blocked = await startBrowserStorage({ context })
    expect(blocked.legacyMove).toEqual({ status: 'no-legacy-data' })
    expect(blocked.pendingEdits.write({ cv, baseUpdatedAt: cv.updatedAt, writer: 'tab' })).toBe(true)
    expect(blocked.pendingEdits.list(cv.id)).toHaveLength(1)
    expect(items.size).toBe(1)
    Reflect.deleteProperty(globalThis, 'localStorage')
  })

  it('asks for persistent storage only in its own step', async () => {
    expect(await requestBrowserPersistentStorage()).toBe('persisted')
    expect(manager.persist).toHaveBeenCalledOnce()
  })

  it('gives "unsupported" when the browser has no StorageManager', async () => {
    vi.stubGlobal('navigator', { language: 'en-GB' })

    expect(await requestBrowserPersistentStorage()).toBe('unsupported')
  })
})

describe('browser storage start: the pending-edit sweep', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('removes the pending edits of a deleted CV and of the older format, and keeps the others', async () => {
    stubBrowser()
    const items = new Map<string, string>([
      ['craftcv:pending-edit:gone:tab', JSON.stringify({ writer: 'tab', revision: 'r', writtenAt: '2026-03-01T00:00:00.000Z', baseUpdatedAt: 'x', cv: {} })],
      ['craftcv:pending-edit:gone', JSON.stringify({ writer: 'tab', baseUpdatedAt: 'x', cv: {} })],
      ['craftcv:other', 'kept'],
    ])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
      key: (index: number) => Array.from(items.keys())[index] ?? null,
      get length() {
        return items.size
      },
    })

    await startBrowserStorage({ context })

    expect(Array.from(items.keys())).toEqual(['craftcv:other'])
  })
})
