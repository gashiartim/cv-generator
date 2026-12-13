import { useEffect, type RefObject } from 'react'

/** Space between the focused element and the message, in CSS pixels. */
const GAP = 8

function overlaps(a: DOMRect, b: DOMRect): boolean {
  return a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right
}

/**
 * While a fixed message shows at the bottom of the window, the focused
 * element is never under it (WCAG 2.4.11 Focus Not Obscured): the page gets a
 * bottom scroll padding of the message height, so the browser scrolls a newly
 * focused element above it, and an element that is already under the message
 * when it opens or when it gets the focus is scrolled up. The page also gets
 * a bottom padding of the same height, so the last element of the page can
 * scroll above the message. The sizes follow the message when its height
 * changes (a longer text, a narrow window).
 */
export function useKeepFocusClear(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const message = ref.current
    const view = message?.ownerDocument.defaultView
    if (!message || !view) return
    const doc = message.ownerDocument
    const root = doc.documentElement
    const previous = { scroll: root.style.scrollPaddingBottom, padding: root.style.paddingBottom }
    function measure() {
      const room = `${Math.max(0, view!.innerHeight - message!.getBoundingClientRect().top + GAP)}px`
      root.style.scrollPaddingBottom = room
      root.style.paddingBottom = room
    }
    measure()
    const resize = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(measure) : null
    resize?.observe(message)

    function reveal(target: EventTarget | null) {
      if (!(target instanceof view!.HTMLElement) || message!.contains(target) || target === doc.body) return
      const box = target.getBoundingClientRect()
      const covered = message!.getBoundingClientRect()
      if (overlaps(box, covered)) view!.scrollBy({ top: box.bottom - covered.top + GAP })
    }

    reveal(doc.activeElement)
    const onFocusIn = (event: FocusEvent) => reveal(event.target)
    doc.addEventListener('focusin', onFocusIn)
    return () => {
      doc.removeEventListener('focusin', onFocusIn)
      resize?.disconnect()
      root.style.scrollPaddingBottom = previous.scroll
      root.style.paddingBottom = previous.padding
    }
  }, [ref])
}
