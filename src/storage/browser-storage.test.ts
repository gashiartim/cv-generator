import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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

describe('browser storage edge', () => {
  let manager: ReturnType<typeof stubBrowser>

  beforeEach(() => {
    manager = stubBrowser()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('starts the storage without asking for persistent storage (no permission prompt on a first visit)', async () => {
    const storage = await startBrowserStorage()

    expect(await storage.repository.list()).toEqual([])
    expect(storage.legacyMove).toEqual({ status: 'no-legacy-data' })
    expect(manager.persist).not.toHaveBeenCalled()
    expect(manager.persisted).not.toHaveBeenCalled()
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
