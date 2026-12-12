import { createId, type IdFactory } from '~/cv/model/id'
import { isRecord } from '~/cv/read/guards'

/**
 * A deep copy in which each `id` field gets a new value. It works for every
 * part of a CV, so a new section or entry type needs no change here.
 */
export function cloneWithNewIds<T>(value: T, newId: IdFactory = createId): T {
  if (Array.isArray(value)) return value.map((item) => cloneWithNewIds(item, newId)) as T
  if (!isRecord(value)) return value
  const copy: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) {
    copy[key] = key === 'id' && typeof child === 'string' ? newId() : cloneWithNewIds(child, newId)
  }
  return copy as T
}
