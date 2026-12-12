import type { CV } from '~/cv'

/** The order of `CVReader.list`: the most recently updated first, then by id. */
export function compareForList(a: CV, b: CV): number {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}
