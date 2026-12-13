// @vitest-environment happy-dom
import { cleanup, render } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useKeepFocusClear } from '~/ui/removal/use-keep-focus-clear'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function rect(top: number, bottom: number, left = 0, right = 300): DOMRect {
  return { top, bottom, left, right, width: right - left, height: bottom - top, x: left, y: top, toJSON: () => ({}) }
}

function Message() {
  const ref = useRef<HTMLElement>(null)
  useKeepFocusClear(ref)
  return <section ref={ref} aria-label="Undo" data-testid="message" />
}

describe('the focus stays clear of the fixed message (WCAG 2.4.11)', () => {
  it('keeps a bottom scroll padding and page padding of the message height while the message shows', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(700)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(rect(630, 682))
    const { unmount } = render(<Message />)
    expect(document.documentElement.style.scrollPaddingBottom).toBe('78px')
    expect(document.documentElement.style.paddingBottom).toBe('78px')
    unmount()
    expect(document.documentElement.style.scrollPaddingBottom).toBe('')
    expect(document.documentElement.style.paddingBottom).toBe('')
  })

  it('scrolls up a focused element that is under the message, and not one that is clear of it', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(700)
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined)
    const under = document.createElement('button')
    const clear = document.createElement('button')
    document.body.append(under, clear)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this === under) return rect(650, 690, 20, 120)
      if (this === clear) return rect(100, 140, 20, 120)
      return rect(630, 682, 16, 245)
    })
    under.focus()
    render(<Message />)
    expect(scrollBy).toHaveBeenCalledWith({ top: 68 })
    scrollBy.mockClear()
    clear.focus()
    expect(scrollBy).not.toHaveBeenCalled()
    under.focus()
    expect(scrollBy).toHaveBeenCalledWith({ top: 68 })
    under.remove()
    clear.remove()
  })
})
