// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { richTextFromPlain } from '~/cv'
import { toggleFormat } from '~/editor/fields/rich-text/format-commands'
import { RichTextField } from '~/editor/fields/rich-text/RichTextField'
import { selectRange } from '~/editor/fields/rich-text/selection'

vi.mock('~/editor/fields/rich-text/selection', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/editor/fields/rich-text/selection')>()
  return { ...actual, selectRange: vi.fn(actual.selectRange) }
})
vi.mock('~/editor/fields/rich-text/format-commands', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/editor/fields/rich-text/format-commands')>()
  return { ...actual, toggleFormat: vi.fn(), isFormatActive: vi.fn(() => false) }
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

/** Selects all text of the field, then leaves it: the field keeps this as its last selection. */
function selectAllAndLeave(field: HTMLElement) {
  field.focus()
  const range = document.createRange()
  range.selectNodeContents(field)
  const selection = window.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
  fireEvent.blur(field)
  field.blur()
}

describe('RichTextField formats the live selection (M1)', () => {
  it('with the field focused, Ctrl+B formats the current selection and does not restore an old one', () => {
    render(<RichTextField label="Summary text" value={richTextFromPlain('Acme React')} onChange={vi.fn()} />)
    const field = screen.getByRole('textbox')
    selectAllAndLeave(field)
    field.focus()
    vi.mocked(selectRange).mockClear()

    fireEvent.keyDown(field, { key: 'b', ctrlKey: true })

    expect(toggleFormat).toHaveBeenCalledWith('bold')
    expect(selectRange).not.toHaveBeenCalled()
  })

  it('with the focus outside the field, a toolbar button restores the last selection first', () => {
    render(<RichTextField label="Summary text" value={richTextFromPlain('Acme React')} onChange={vi.fn()} />)
    const field = screen.getByRole('textbox')
    selectAllAndLeave(field)
    expect(document.activeElement).not.toBe(field)
    vi.mocked(selectRange).mockClear()

    fireEvent.click(screen.getByRole('button', { name: /bold/i }))

    expect(selectRange).toHaveBeenCalledTimes(1)
    expect(toggleFormat).toHaveBeenCalledWith('bold')
  })
})
