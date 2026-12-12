import { migrateCV, type CV, type IdFactory } from '~/cv'

/** What a repository needs to read stored data into a current CV. */
export type StoredCVContext = {
  /** The current time as an ISO 8601 timestamp. */
  now: () => string
  /** Makes ids for parts of stored data that have no id or a repeated id. */
  newId: IdFactory
  /** The browser locale. It selects the default paper size. */
  locale?: string
}

/**
 * Reads one stored record into a current CV, through the migration chain.
 * The record key is the CV id, so the returned CV always has that id.
 * Returns null for data that is not a readable CV. Never throws.
 */
export function readStoredCV(key: string, raw: unknown, context: StoredCVContext): CV | null {
  const result = migrateCV(raw, { now: context.now(), newId: context.newId, locale: context.locale })
  if (!result.ok) return null
  return result.cv.id === key ? result.cv : { ...result.cv, id: key }
}
