import { useEffect, useRef, useState, type RefObject } from 'react'
import { afterRestore, type Removal } from '~/ui/removal/removal'
import { useReportRemoval } from '~/ui/removal/removal-reporter'
import { useDragReorder, type DragReorder } from '~/editor/reorder/use-drag-reorder'
import { useAnnounce } from '~/ui/announcer'

export type FocusPlace = 'start' | 'end'

/** The part of an item that takes the focus (a field, or a function that focuses the first field). */
export type FocusTarget = { focus(at?: FocusPlace): void }

/** Where the focus goes after a delete. */
export type FocusAfterRemove = 'add-button' | 'neighbour'

export type ReorderableListOptions<Item extends { id: string }> = {
  items: ReadonlyArray<Item>
  /** The kind of item in messages, for example "Bullet". */
  noun: string
  /** Adds an empty item at this index and returns its id. */
  onAdd?: (atIndex: number) => string | undefined
  /** Deletes the item and returns what was removed. */
  onRemove: (id: string) => Removal | null
  onMove: (id: string, toIndex: number) => void
  /** `add-button` (the default) or `neighbour`: the next item, else the previous one, else the add button. */
  focusAfterRemove?: FocusAfterRemove
  /**
   * True for an item with nothing of value (for example a bullet with no
   * text). Its delete is announced but not reported for undo. With no
   * predicate, each delete is reported.
   */
  isEmpty?: (item: Item) => boolean
}

type ItemProps = ReturnType<DragReorder['itemProps']> & {
  'data-reorder-item': true
  /** Set while this item is dragged. Style it with `data-[dragged]:…`. */
  'data-dragged'?: true
  /** Set on the item where the dragged item goes. Style it with `data-[drop-target]:…`. */
  'data-drop-target'?: true
}

export type MoveProps = { index: number; count: number; onMove: (toIndex: number) => void }

export type ReorderableList = {
  /** Props for the element of one item: drop target and drag state. */
  itemProps(id: string, index: number): ItemProps
  /** Props for the drag handle of one item. */
  handleProps(id: string): ReturnType<DragReorder['handleProps']>
  /** Props for `MoveButtons` of one item. */
  moveProps(id: string, index: number): MoveProps
  /** Adds an item (at the end when no index is given) and moves the focus to it. */
  add(atIndex?: number): void
  /** Deletes the item, reports what was removed, and moves the focus. */
  remove(id: string, options?: { focus?: 'previous' }): void
  /** A ref callback that registers the focus target of one item. */
  focusRef(id: string): (target: FocusTarget | null) => void
  addButtonRef: RefObject<HTMLButtonElement | null>
  /**
   * The list container: the focus target after the last item is deleted in a
   * list with no add button. Put it on the container with `tabIndex={-1}` and
   * an accessible name (for example `aria-label="Sections"`).
   */
  listRef: RefObject<HTMLElement | null>
  /** The id of the item that the last add made, until it gets the focus (for example to open it). */
  addedId: string | null
}

type FocusRequest = { id: string; at: FocusPlace } | { id: null }

/**
 * The behaviour of every reorderable list of the editor (entries, bullets,
 * links, sections): add, delete, move with buttons and with drag, the focus
 * after each of them (and after the undo of a delete), and the screen reader messages. A delete goes to the
 * removal reporter (one place: `removal-host.ts`), except the delete of an
 * empty item (`isEmpty`), which has nothing to restore. The components that
 * use it have only markup.
 */
export function useReorderableList<Item extends { id: string }>({
  items,
  noun,
  onAdd,
  onRemove,
  onMove,
  focusAfterRemove = 'add-button',
  isEmpty,
}: ReorderableListOptions<Item>): ReorderableList {
  const announce = useAnnounce()
  const reportRemoval = useReportRemoval()
  const targets = useRef(new Map<string, FocusTarget>())
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLElement>(null)
  const [request, setRequest] = useState<FocusRequest | null>(null)

  function move(id: string, toIndex: number) {
    onMove(id, toIndex)
    announce(`${noun} moved to position ${toIndex + 1} of ${items.length}`)
  }
  const drag = useDragReorder(move)

  useEffect(() => {
    if (!request) return
    if (request.id === null) (addButtonRef.current ?? listRef.current)?.focus()
    else targets.current.get(request.id)?.focus(request.at)
    setRequest(null)
  }, [request, items])

  function focusAfter(index: number, preferPrevious: boolean): FocusRequest {
    if (focusAfterRemove === 'add-button') return { id: null }
    const previous = items[index - 1]
    const next = items[index + 1]
    if (preferPrevious && previous) return { id: previous.id, at: 'end' }
    if (next) return { id: next.id, at: 'start' }
    if (previous) return { id: previous.id, at: 'end' }
    return { id: null }
  }

  return {
    itemProps: (id, index) => ({
      'data-reorder-item': true,
      ...(drag.draggedId === id ? { 'data-dragged': true } : {}),
      ...(drag.targetIndex === index && drag.draggedId !== null && drag.draggedId !== id
        ? { 'data-drop-target': true }
        : {}),
      ...drag.itemProps(index),
    }),
    handleProps: drag.handleProps,
    moveProps: (id, index) => ({ index, count: items.length, onMove: (toIndex) => move(id, toIndex) }),
    add(atIndex = items.length) {
      const id = onAdd?.(atIndex)
      if (id) setRequest({ id, at: 'start' })
    },
    remove(id, options) {
      const index = items.findIndex((item) => item.id === id)
      const item = items[index]
      if (!item) return
      const next = focusAfter(index, options?.focus === 'previous')
      const empty = isEmpty?.(item) ?? false
      const removal = onRemove(id)
      if (!removal) return
      // An empty item has nothing to restore: no undo message, only the announcement.
      if (empty) announce(`${removal.noun} deleted`)
      // After an undo, the focus goes to the item that came back.
      else reportRemoval(afterRestore(removal, () => setRequest({ id, at: 'start' })))
      setRequest(next)
    },
    focusRef: (id) => (target) => {
      if (target) targets.current.set(id, target)
      else targets.current.delete(id)
    },
    addButtonRef,
    listRef,
    addedId: request && request.id !== null ? request.id : null,
  }
}
