import { flushSync } from 'react-dom'

/** What the user can type in. The same selector as the focus of a new entry. */
const FIELD = 'input, select, textarea, [contenteditable="true"]'

/** True when the control hides its content now: a closed disclosure, or a tab that is not selected. */
function hidesContent(control: HTMLElement): boolean {
  if (control.getAttribute('role') === 'tab') return control.getAttribute('aria-selected') === 'false'
  return control.getAttribute('aria-expanded') === 'false'
}

function openPanel(root: Document, content: HTMLElement): void {
  const control = Array.from(root.querySelectorAll<HTMLElement>('button[aria-controls]')).find(
    (button) => button.getAttribute('aria-controls') === content.id,
  )
  if (control && hidesContent(control)) flushSync(() => control.click())
}

/** Opens each closed panel (or tab panel) around the element, the outer one first. */
function openAncestors(root: Document, element: HTMLElement): void {
  const closed: HTMLElement[] = []
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (node.hidden && node.id) closed.unshift(node)
  }
  for (const content of closed) openPanel(root, content)
}

function isShown(element: HTMLElement): boolean {
  return element.closest('[hidden]') === null
}

/**
 * Moves the focus to a place of the form: opens the closed panels around it
 * (and its own panel), then focuses the field itself, or the first field in
 * it, or its panel button when no field shows.
 */
export function revealAndFocus(root: Document, element: HTMLElement): void {
  openAncestors(root, element)
  const ownToggle = element.querySelector<HTMLElement>('button[aria-expanded]')
  if (!element.matches(FIELD) && ownToggle?.getAttribute('aria-expanded') === 'false') {
    flushSync(() => ownToggle.click())
  }
  const field = element.matches(FIELD)
    ? element
    : Array.from(element.querySelectorAll<HTMLElement>(FIELD)).find(isShown)
  const target = field ?? ownToggle ?? element
  if (target === element && !element.hasAttribute('tabindex')) element.tabIndex = -1
  target.focus()
  target.scrollIntoView?.({ block: 'center' })
}

/** Focuses the first id that is in the page. Returns false when none is. */
export function focusFirstAnchor(root: Document, ids: readonly string[]): boolean {
  for (const id of ids) {
    const element = root.getElementById(id)
    if (element) {
      revealAndFocus(root, element)
      return true
    }
  }
  return false
}
