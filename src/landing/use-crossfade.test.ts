// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCrossfade } from '~/landing/use-crossfade'

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query.includes('reduce'), media: query }))
}

describe('useCrossfade', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('fades out, then shows the new value', () => {
    mockReducedMotion(false)
    const { result, rerender } = renderHook(({ value }) => useCrossfade(value, 200), { initialProps: { value: 'a' } })
    expect(result.current).toEqual({ shown: 'a', visible: true })

    rerender({ value: 'b' })
    expect(result.current).toEqual({ shown: 'a', visible: false })

    act(() => vi.advanceTimersByTime(200))
    expect(result.current).toEqual({ shown: 'b', visible: true })
  })

  it('cancels the fade when the value changes back', () => {
    mockReducedMotion(false)
    const { result, rerender } = renderHook(({ value }) => useCrossfade(value, 200), { initialProps: { value: 'a' } })
    rerender({ value: 'b' })
    rerender({ value: 'a' })
    act(() => vi.advanceTimersByTime(200))
    expect(result.current).toEqual({ shown: 'a', visible: true })
  })

  it('shows the new value at once with reduced motion', () => {
    mockReducedMotion(true)
    const { result, rerender } = renderHook(({ value }) => useCrossfade(value, 200), { initialProps: { value: 'a' } })
    rerender({ value: 'b' })
    expect(result.current).toEqual({ shown: 'b', visible: true })
  })
})
