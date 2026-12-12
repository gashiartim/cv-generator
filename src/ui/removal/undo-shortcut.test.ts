// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { isUndoShortcut } from '~/ui/removal/undo-shortcut'

function press(changes: Partial<Parameters<typeof isUndoShortcut>[0]> = {}) {
  return { key: 'z', ctrlKey: true, metaKey: false, shiftKey: false, altKey: false, target: document.body, ...changes }
}

function element(html: string, selector: string) {
  document.body.innerHTML = html
  return document.querySelector(selector)
}

describe('isUndoShortcut', () => {
  it('is Ctrl+Z or Command+Z, also with Caps Lock', () => {
    expect(isUndoShortcut(press())).toBe(true)
    expect(isUndoShortcut(press({ ctrlKey: false, metaKey: true }))).toBe(true)
    expect(isUndoShortcut(press({ key: 'Z' }))).toBe(true)
  })

  it('is not redo, another key, a key with no modifier, or both modifiers', () => {
    expect(isUndoShortcut(press({ shiftKey: true }))).toBe(false)
    expect(isUndoShortcut(press({ altKey: true }))).toBe(false)
    expect(isUndoShortcut(press({ key: 'y' }))).toBe(false)
    expect(isUndoShortcut(press({ ctrlKey: false }))).toBe(false)
    expect(isUndoShortcut(press({ metaKey: true }))).toBe(false)
  })

  it('leaves the browser text undo in text fields and in the rich text field', () => {
    expect(isUndoShortcut(press({ target: element('<input>', 'input') }))).toBe(false)
    expect(isUndoShortcut(press({ target: element('<textarea></textarea>', 'textarea') }))).toBe(false)
    expect(isUndoShortcut(press({ target: element('<div contenteditable="true"><b>x</b></div>', 'b') }))).toBe(false)
  })

  it('works on buttons and other controls', () => {
    expect(isUndoShortcut(press({ target: element('<button>Add entry</button>', 'button') }))).toBe(true)
    expect(isUndoShortcut(press({ target: element('<div contenteditable="false"><button>x</button></div>', 'button') }))).toBe(true)
    expect(isUndoShortcut(press({ target: null }))).toBe(true)
  })
})
