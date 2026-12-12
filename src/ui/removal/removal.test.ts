import { describe, expect, it, vi } from 'vitest'
import { afterRestore, type Removal } from '~/ui/removal/removal'

const removal = (restore: Removal['restore']): Removal => ({ noun: 'Entry', index: 2, restore })

describe('afterRestore', () => {
  it('keeps the noun and the index, and calls back after a restore that worked (sync and async)', async () => {
    const onRestored = vi.fn()
    const sync = afterRestore(removal(() => true), onRestored)
    expect(sync).toMatchObject({ noun: 'Entry', index: 2 })
    expect(sync.restore()).toBe(true)
    expect(onRestored).toHaveBeenCalledTimes(1)
    await expect(afterRestore(removal(async () => true), onRestored).restore()).resolves.toBe(true)
    expect(onRestored).toHaveBeenCalledTimes(2)
  })

  it('does not call back when the restore fails or rejects', async () => {
    const onRestored = vi.fn()
    expect(afterRestore(removal(() => false), onRestored).restore()).toBe(false)
    await expect(afterRestore(removal(async () => false), onRestored).restore()).resolves.toBe(false)
    await expect(afterRestore(removal(() => Promise.reject(new Error('x'))), onRestored).restore()).rejects.toThrow('x')
    expect(onRestored).not.toHaveBeenCalled()
  })
})
