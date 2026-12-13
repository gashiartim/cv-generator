/** The keys of the undo shortcut, for `aria-keyshortcuts` (Ctrl+Z, and Command+Z on a Mac). */
export const UNDO_KEYSHORTCUTS = 'Control+Z Meta+Z'

export type KeyPress = {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  altKey: boolean
  target: EventTarget | null
}

/** A field where Ctrl+Z (or Command+Z) is the browser's own text undo. */
const TEXT_EDITING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

function inTextField(target: EventTarget | null): boolean {
  const element = target as { closest?: (selector: string) => unknown } | null
  return typeof element?.closest === 'function' && element.closest(TEXT_EDITING) !== null
}

/**
 * True for Ctrl+Z or Command+Z (no Shift, no Alt: those are redo and other
 * commands) outside a text field. In a text field the key stays the
 * browser's text undo.
 */
export function isUndoShortcut(press: KeyPress): boolean {
  if (press.key.toLowerCase() !== 'z' || press.shiftKey || press.altKey) return false
  if (press.ctrlKey === press.metaKey) return false
  return !inTextField(press.target)
}
