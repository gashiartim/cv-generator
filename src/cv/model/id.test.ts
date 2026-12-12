import { afterEach, describe, expect, it, vi } from 'vitest'
import { createId } from '~/cv'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('createId', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('gives a UUID', () => {
    expect(createId()).toMatch(UUID_V4)
  })

  it('works when crypto.randomUUID does not exist (no secure context)', () => {
    const { getRandomValues } = globalThis.crypto
    vi.stubGlobal('crypto', { getRandomValues: getRandomValues.bind(globalThis.crypto) })

    const ids = Array.from({ length: 50 }, () => createId())

    expect(ids.every((id) => UUID_V4.test(id))).toBe(true)
    expect(new Set(ids).size).toBe(50)
  })

  it('works when crypto does not exist', () => {
    vi.stubGlobal('crypto', undefined)

    expect(createId()).toMatch(UUID_V4)
  })
})
