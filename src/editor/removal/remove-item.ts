import type { CV } from '~/cv'
import type { CVChange, EditResult } from '~/editor/state/editor-store'
import type { Removal } from '~/ui/removal/removal'

export type { Removal } from '~/ui/removal/removal'

type RemoveOptions<Item extends { id: string }> = {
  noun: string
  /** The list that holds the item, in this CV. */
  listOf: (cv: CV) => readonly Item[]
  remove: (cv: CV) => CV
  restore: (item: Item, index: number) => CVChange
}

/**
 * Deletes one item with `edit` and returns what was removed, or null when
 * there was no such item. Each delete action of the editor uses it.
 */
export function removeItem<Item extends { id: string }>(
  edit: (change: CVChange) => EditResult,
  id: string,
  { noun, listOf, remove, restore }: RemoveOptions<Item>,
): Removal | null {
  let removal: Removal | null = null
  edit((cv) => {
    const items = listOf(cv)
    const index = items.findIndex((item) => item.id === id)
    const item = items[index]
    if (!item) return cv
    const change = restore(item, index)
    removal = { noun, index, restore: () => edit(change).changed }
    return remove(cv)
  })
  return removal
}
