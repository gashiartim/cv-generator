// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState, type RefObject } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { useReorderableList } from '~/editor/reorder/use-reorderable-list'

afterEach(cleanup)

/** A list with no add button, as the section list. */
function Sections({ initial }: { initial: string[] }) {
  const [items, setItems] = useState(initial.map((id) => ({ id })))
  const list = useReorderableList({
    items,
    noun: 'Section',
    focusAfterRemove: 'neighbour',
    onMove: () => undefined,
    onRemove: (id) => {
      const index = items.findIndex((item) => item.id === id)
      setItems((current) => current.filter((item) => item.id !== id))
      return { noun: 'Section', index, restore: () => true }
    },
  })
  return (
    <div ref={list.listRef as RefObject<HTMLDivElement>} tabIndex={-1} aria-label="Sections">
      {items.map((item) => (
        <button key={item.id} ref={(button) => list.focusRef(item.id)(button && { focus: () => button.focus() })} onClick={() => list.remove(item.id)}>
          Delete {item.id}
        </button>
      ))}
    </div>
  )
}

describe('useReorderableList', () => {
  it('after a delete, focuses the next item', async () => {
    render(<Sections initial={['a', 'b']} />)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete a' })))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Delete b' }))
  })

  it('after the last item is deleted in a list with no add button, focuses the list', async () => {
    render(<Sections initial={['a']} />)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete a' })))
    expect(document.activeElement).toBe(screen.getByLabelText('Sections'))
  })
})
