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

/** Opens the closed panels around the element, then its own panel. Returns its panel button (null for a field). */
function revealPanel(root: Document, element: HTMLElement): HTMLElement | null {
  openAncestors(root, element)
  if (element.matches(FIELD)) return null
  const ownToggle = element.querySelector<HTMLElement>('button[aria-expanded]')
  if (ownToggle?.getAttribute('aria-expanded') === 'false') flushSync(() => ownToggle.click())
  return ownToggle
}

/** Makes an element that is not a control able to take the focus from code (not from the Tab key). */
function focusable(element: HTMLElement): HTMLElement {
  if (!element.hasAttribute('tabindex')) element.tabIndex = -1
  return element
}

/**
 * Moves the focus to a place of the form: opens the closed panels around it
 * (and its own panel), then focuses the field itself, or the first field in
 * it, or its panel button when no field shows.
 */
export function revealAndFocus(root: Document, element: HTMLElement): void {
  const ownToggle = revealPanel(root, element)
  const field = element.matches(FIELD)
    ? element
    : Array.from(element.querySelectorAll<HTMLElement>(FIELD)).find(isShown)
  const target = field ?? ownToggle ?? focusable(element)
  target.focus()
  target.scrollIntoView?.({ block: 'center' })
}

/**
 * Moves to a part of the form (the Contact details or a Section): opens it
 * and the panels around it, puts its top at the top of the scroll area and
 * focuses its title button. Returns false when the id is not in the page.
 */
export function revealAndFocusPart(root: Document, id: string): boolean {
  const element = root.getElementById(id)
  if (!element) return false
  const target = revealPanel(root, element) ?? focusable(element)
  target.focus({ preventScroll: true })
  element.scrollIntoView?.({ block: 'start' })
  return true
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
