/**
 * Pure helpers for ordered lists of items with an id. Each helper returns the
 * same list when nothing changes, so callers can skip work on no-ops.
 */
type WithId = { id: string }

export function append<T>(list: T[], item: T): T[] {
  return [...list, item]
}

export function replaceById<T extends WithId>(list: T[], id: string, update: (item: T) => T): T[] {
  const index = list.findIndex((item) => item.id === id)
  if (index === -1) return list
  const current = list[index] as T
  const next = update(current)
  if (next === current) return list
  return list.map((item, i) => (i === index ? next : item))
}

export function removeById<T extends WithId>(list: T[], id: string): T[] {
  const next = list.filter((item) => item.id !== id)
  return next.length === list.length ? list : next
}

/** Moves the item to toIndex. toIndex is clamped to the list bounds. */
export function moveById<T extends WithId>(list: T[], id: string, toIndex: number): T[] {
  const from = list.findIndex((item) => item.id === id)
  if (from === -1) return list
  const to = Math.min(Math.max(Math.trunc(toIndex), 0), list.length - 1)
  if (from === to) return list
  const next = [...list]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved as T)
  return next
}

/** Inserts a copy of the item directly after it. */
export function duplicateById<T extends WithId>(list: T[], id: string, copy: (item: T) => T): T[] {
  const index = list.findIndex((item) => item.id === id)
  if (index === -1) return list
  const next = [...list]
  next.splice(index + 1, 0, copy(list[index] as T))
  return next
}

/**
 * Inserts the item at index (clamped to the list bounds). Nothing changes when
 * an item with the same id is in the list, so a restore never makes a copy.
 */
export function insertAt<T extends WithId>(list: T[], item: T, index: number): T[] {
  if (list.some((current) => current.id === item.id)) return list
  const at = Math.min(Math.max(Math.trunc(index), 0), list.length)
  return [...list.slice(0, at), item, ...list.slice(at)]
}
