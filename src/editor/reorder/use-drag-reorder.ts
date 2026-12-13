import { useState, type DragEvent } from 'react'

export type DragReorder = {
  /** The id of the item that is dragged now. */
  draggedId: string | null
  /** The index where the dragged item goes when it is dropped now. */
  targetIndex: number | null
  /** Props for the drag handle of one item. */
  handleProps(id: string): {
    draggable: true
    onDragStart: (event: DragEvent<HTMLElement>) => void
    onDragEnd: () => void
  }
  /** Props for one item (the drop target). */
  itemProps(index: number): {
    onDragOver: (event: DragEvent<HTMLElement>) => void
    onDrop: (event: DragEvent<HTMLElement>) => void
  }
}

/**
 * Reorder by drag (HTML drag and drop) with a handle. Each list has its own
 * state, so a list inside an item of another list works. Move up / move down
 * buttons are the alternative for keyboard and touch (WCAG 2.5.7).
 */
export function useDragReorder(onMove: (id: string, toIndex: number) => void): DragReorder {
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [targetIndex, setTargetIndex] = useState<number | null>(null)

  const reset = () => {
    setDraggedId(null)
    setTargetIndex(null)
  }

  return {
    draggedId,
    targetIndex,
    handleProps: (id) => ({
      draggable: true,
      onDragStart: (event) => {
        event.stopPropagation()
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', id)
        const item = event.currentTarget.closest('[data-reorder-item]')
        if (item instanceof HTMLElement) event.dataTransfer.setDragImage(item, 16, 16)
        setDraggedId(id)
      },
      onDragEnd: reset,
    }),
    itemProps: (index) => ({
      onDragOver: (event) => {
        if (draggedId === null) return
        event.preventDefault()
        event.stopPropagation()
        event.dataTransfer.dropEffect = 'move'
        if (targetIndex !== index) setTargetIndex(index)
      },
      onDrop: (event) => {
        if (draggedId === null) return
        event.preventDefault()
        event.stopPropagation()
        onMove(draggedId, index)
        reset()
      },
    }),
  }
}
