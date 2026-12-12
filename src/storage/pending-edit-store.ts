import type { CV } from '~/cv'
import { readStoredCV, type StoredCVContext } from '~/storage/stored-cv'

/**
 * An unsaved CV that an editor session wrote ahead before the page went away
 * (the async IndexedDB save can be stopped by the page unload). The next
 * editor of this CV recovers it with the compare rules of a save.
 */
export type PendingEdit = {
  /** The CV on the screen, with changes that may not be stored. */
  cv: CV
  /** The `updatedAt` of the stored CV that these changes start from. */
  baseUpdatedAt: string
  /** The editor session that wrote it (only that session, or one that recovered it, removes it). */
  writer: string
}

/**
 * The pending edits, one per CV. Synchronous, so a write in a `pagehide`
 * handler is done before the page goes away. Never throws.
 */
export interface PendingEditStore {
  /** The pending edit of the CV, or null (none, or not readable). */
  read(cvId: string): PendingEdit | null
  /** Returns false when it cannot be stored (for example the storage quota is full, or site data is blocked). */
  write(edit: PendingEdit): boolean
  /** Removes the pending edit of the CV, but only when one of `writers` wrote it. */
  remove(cvId: string, writers: ReadonlySet<string>): void
}

/** The part of the Web Storage API that the pending edits use. Pass `localStorage`. */
export type PendingEditStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const KEY_PREFIX = 'craftcv:pending-edit:'

export const pendingEditKey = (cvId: string) => `${KEY_PREFIX}${cvId}`

type StoredRecord = { baseUpdatedAt?: unknown; writer?: unknown; cv?: unknown }

/**
 * Pending edits in a Web Storage (`localStorage` in the browser): it keeps
 * them when the tab closes, and the next tab can read them. The CV is read
 * with the stored-CV reader (`migrateCV`), so broken or newer data gives null.
 */
export function createPendingEditStore(storage: PendingEditStorage, context: StoredCVContext): PendingEditStore {
  function readRecord(cvId: string): StoredRecord | null {
    try {
      const text = storage.getItem(pendingEditKey(cvId))
      if (text === null) return null
      const record: unknown = JSON.parse(text)
      return typeof record === 'object' && record !== null ? (record as StoredRecord) : null
    } catch {
      return null
    }
  }

  return {
    read(cvId) {
      const record = readRecord(cvId)
      if (!record || typeof record.baseUpdatedAt !== 'string' || typeof record.writer !== 'string') return null
      const cv = readStoredCV(cvId, record.cv, context)
      return cv ? { cv, baseUpdatedAt: record.baseUpdatedAt, writer: record.writer } : null
    },
    write({ cv, baseUpdatedAt, writer }) {
      try {
        storage.setItem(pendingEditKey(cv.id), JSON.stringify({ baseUpdatedAt, writer, cv }))
        return true
      } catch {
        return false
      }
    },
    remove(cvId, writers) {
      const writer = readRecord(cvId)?.writer
      if (typeof writer !== 'string' || !writers.has(writer)) return
      try {
        storage.removeItem(pendingEditKey(cvId))
      } catch {
        // The storage is blocked: nothing to remove.
      }
    },
  }
}

/** A Web Storage in memory, for tests and for a browser that blocks site data. */
export function createMemoryPendingEditStorage(): PendingEditStorage & { readonly size: number } {
  const items = new Map<string, string>()
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, String(value)),
    removeItem: (key) => void items.delete(key),
    get size() {
      return items.size
    },
  }
}
