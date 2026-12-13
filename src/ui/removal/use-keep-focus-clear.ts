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
 * when it opens or when it gets the focus is scrolled up.
 */
export function useKeepFocusClear(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const message = ref.current
    const view = message?.ownerDocument.defaultView
    if (!message || !view) return
    const doc = message.ownerDocument
    const root = doc.documentElement
    const previous = root.style.scrollPaddingBottom
    root.style.scrollPaddingBottom = `${Math.max(0, view.innerHeight - message.getBoundingClientRect().top + GAP)}px`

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
      root.style.scrollPaddingBottom = previous
    }
  }, [ref])
}
