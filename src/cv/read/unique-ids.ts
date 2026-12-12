import type { IdFactory } from '~/cv/model/id'
import { mapIds } from '~/cv/model/map-ids'

/** A copy in which each repeated `id` value gets a new id. The first use of an id stays. */
export function withUniqueIds<T>(value: T, newId: IdFactory): T {
  const seen = new Set<string>()
  return mapIds(value, (id) => {
    const unique = seen.has(id) ? newId() : id
    seen.add(unique)
    return unique
  })
}
