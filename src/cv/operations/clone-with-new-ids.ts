import type { IdFactory } from '~/cv/model/id'
import { mapIds } from '~/cv/model/map-ids'

/** A deep copy in which each `id` field gets a new value. */
export function cloneWithNewIds<T>(value: T, newId: IdFactory): T {
  return mapIds(value, () => newId())
}
