/** Helpers for the text selection inside one editable element. */

/** The current selection range when it is inside the element. */
export function rangeInside(element: HTMLElement): Range | null {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return null
  const range = selection.getRangeAt(0)
  return element.contains(range.commonAncestorContainer) ? range.cloneRange() : null
}

export function selectRange(range: Range): void {
  const selection = window.getSelection()
  if (!selection) return
  selection.removeAllRanges()
  selection.addRange(range)
}

/** Puts the caret at the start or the end of the element. */
export function placeCaret(element: HTMLElement, at: 'start' | 'end'): void {
  const range = document.createRange()
  range.selectNodeContents(element)
  range.collapse(at === 'start')
  selectRange(range)
}

/** The link that holds the start of the range, inside the element. */
export function enclosingLink(element: HTMLElement, range: Range): HTMLAnchorElement | null {
  let node: Node | null = range.startContainer
  while (node && node !== element) {
    if (node instanceof HTMLAnchorElement) return node
    node = node.parentNode
  }
  return null
}
