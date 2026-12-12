import type { FocusPlace, FocusTarget } from '~/editor/reorder/use-reorderable-list'

/** A focus target that puts the caret at the start or the end of the input. */
export function inputTarget(input: HTMLInputElement): FocusTarget {
  return {
    focus(at: FocusPlace = 'start') {
      input.focus()
      const position = at === 'end' ? input.value.length : 0
      input.setSelectionRange(position, position)
    },
  }
}

/** The text of the input after a paste at its selection. */
export function textAfterPaste(input: HTMLInputElement, pasted: string): string {
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? start
  return input.value.slice(0, start) + pasted + input.value.slice(end)
}
