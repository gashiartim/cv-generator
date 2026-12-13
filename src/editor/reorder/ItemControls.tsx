import { ArrowDown, ArrowUp, GripVertical, Trash2 } from 'lucide-react'
import { useRef } from 'react'
import type { DragReorder } from '~/editor/reorder/use-drag-reorder'
import { dangerIconButtonClass, iconButtonClass } from '~/ui/styles'

type DragHandleProps = ReturnType<DragReorder['handleProps']>

/** The look of a reorderable item while it is dragged, and of the place where it goes (see `useReorderableList`). */
export const reorderItemClass =
  'data-[dragged]:opacity-50 data-[drop-target]:ring-2 data-[drop-target]:ring-blue-600/60'

/**
 * The drag handle. It is for pointer users only: keyboard and screen reader
 * users have the move buttons, so the handle is not in the tab order.
 */
export function DragHandle(props: DragHandleProps) {
  return (
    <span
      {...props}
      aria-hidden
      title="Drag to reorder"
      className="inline-flex size-9 shrink-0 cursor-grab items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 active:cursor-grabbing dark:text-slate-400 dark:hover:bg-slate-800"
    >
      <GripVertical className="size-4" />
    </span>
  )
}

type MoveButtonsProps = {
  /** The name of the item for screen readers, for example "bullet 2". */
  itemLabel: string
  index: number
  count: number
  onMove: (toIndex: number) => void
}

/** Move up and move down. The focus stays on the moved item's buttons. */
export function MoveButtons({ itemLabel, index, count, onMove }: MoveButtonsProps) {
  const upRef = useRef<HTMLButtonElement>(null)
  const downRef = useRef<HTMLButtonElement>(null)

  function move(toIndex: number, direction: 'up' | 'down') {
    onMove(toIndex)
    // After the list renders in the new order, keep the focus on this item.
    requestAnimationFrame(() => {
      const preferred = direction === 'up' ? upRef.current : downRef.current
      const other = direction === 'up' ? downRef.current : upRef.current
      const target = preferred && !preferred.disabled ? preferred : other
      target?.focus()
    })
  }

  return (
    <>
      <button
        ref={upRef}
        type="button"
        className={iconButtonClass}
        disabled={index === 0}
        onClick={() => move(index - 1, 'up')}
        aria-label={`Move ${itemLabel} up`}
        title="Move up"
      >
        <ArrowUp aria-hidden className="size-4" />
      </button>
      <button
        ref={downRef}
        type="button"
        className={iconButtonClass}
        disabled={index === count - 1}
        onClick={() => move(index + 1, 'down')}
        aria-label={`Move ${itemLabel} down`}
        title="Move down"
      >
        <ArrowDown aria-hidden className="size-4" />
      </button>
    </>
  )
}

export function DeleteButton({ itemLabel, onDelete }: { itemLabel: string; onDelete: () => void }) {
  return (
    <button
      type="button"
      className={dangerIconButtonClass}
      onClick={onDelete}
      aria-label={`Delete ${itemLabel}`}
      title="Delete"
    >
      <Trash2 aria-hidden className="size-4" />
    </button>
  )
}
