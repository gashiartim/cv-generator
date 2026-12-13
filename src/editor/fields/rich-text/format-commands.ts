/**
 * The browser editing commands that the rich text field uses. All browsers
 * support them in an editable element, and they keep the native undo history
 * (Ctrl+Z). They are in this one file, so a change to a different editing
 * method changes only this file. Each command makes an `input` event, and the
 * field reads its content again from the DOM.
 */

function run(command: string, value?: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false
  return document.execCommand(command, false, value)
}

function state(command: string): boolean {
  if (typeof document === 'undefined' || typeof document.queryCommandState !== 'function') return false
  try {
    return document.queryCommandState(command)
  } catch {
    return false
  }
}

export type InlineFormat = 'bold' | 'italic'

export function toggleFormat(format: InlineFormat): void {
  // Tags (<b>, <i>) and not inline styles.
  run('styleWithCSS', 'false')
  run(format)
}

export function isFormatActive(format: InlineFormat): boolean {
  return state(format)
}

/** Makes the selected text a link, or inserts the URL as linked text when nothing is selected. */
export function applyLink(url: string, selectionIsEmpty: boolean): void {
  if (selectionIsEmpty) {
    const anchor = document.createElement('a')
    anchor.setAttribute('href', url)
    anchor.textContent = url
    run('insertHTML', anchor.outerHTML)
  } else {
    run('createLink', url)
  }
}

export function removeLink(): void {
  run('unlink')
}

export function insertPlainText(text: string): void {
  run('insertText', text)
}

export function insertLineBreak(): void {
  if (!run('insertLineBreak')) run('insertHTML', '<br>')
}
