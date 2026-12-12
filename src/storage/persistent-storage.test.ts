import { describe, expect, it, vi } from 'vitest'
import { requestPersistentStorage } from '~/storage/persistent-storage'

describe('requestPersistentStorage', () => {
  it('asks the browser to keep the data', async () => {
    const persist = vi.fn(async () => true)

    expect(await requestPersistentStorage({ persisted: async () => false, persist })).toBe('persisted')
    expect(persist).toHaveBeenCalledOnce()
  })

  it('does not ask again when the data is already persistent', async () => {
    const persist = vi.fn(async () => true)

    expect(await requestPersistentStorage({ persisted: async () => true, persist })).toBe('persisted')
    expect(persist).not.toHaveBeenCalled()
  })

  it('reports a refusal', async () => {
    expect(await requestPersistentStorage({ persisted: async () => false, persist: async () => false })).toBe('not-persisted')
  })

  it('reports a browser with no StorageManager API', async () => {
    expect(await requestPersistentStorage(undefined)).toBe('unsupported')
    expect(await requestPersistentStorage({})).toBe('unsupported')
  })

  it('does not throw when the request fails', async () => {
    const failing = { persist: async (): Promise<boolean> => Promise.reject(new Error('denied')) }

    expect(await requestPersistentStorage(failing)).toBe('unsupported')
  })
})
