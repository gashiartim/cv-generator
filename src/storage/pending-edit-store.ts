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
  /** The editor session that wrote it. Each session has its own pending edit. */
  writer: string
}

/** A pending edit as stored: `revision` changes with each write, `writtenAt` orders them. */
export type StoredPendingEdit = PendingEdit & {
  revision: string
  writtenAt: string
}

/**
 * The pending edits: at most one per CV and editor session, so no session
 * replaces or removes the unsaved changes of another session. Synchronous,
 * so a write in a `pagehide` handler is done before the page goes away.
 * Never throws.
 */
export interface PendingEditStore {
  /** The readable pending edits of the CV, the most recently written first. */
  list(cvId: string): StoredPendingEdit[]
  /** Writes the pending edit of `writer` (it replaces only the earlier one of that writer). False when it cannot be stored (for example the storage quota is full, or site data is blocked). */
  write(edit: PendingEdit): boolean
  /**
   * Removes the pending edit of `writer`. With `revision`, only when it is
   * still that revision: a live session may have written it again.
   */
  remove(cvId: string, writer: string, revision?: string): void
  /** Removes all pending edits of the CV, also unreadable ones (the CV was deleted). */
  discard(cvId: string): void
}

/** The part of the Web Storage API that the pending edits use. Pass `localStorage`. */
export type PendingEditStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>

const KEY_PREFIX = 'craftcv:pending-edit:'

/** The key prefix of all pending edits of one CV. The parts are encoded, so no CV id is the start of another. */
const cvKeyPrefix = (cvId: string) => `${KEY_PREFIX}${encodeURIComponent(cvId)}:`

const pendingEditKey = (cvId: string, writer: string) => `${cvKeyPrefix(cvId)}${encodeURIComponent(writer)}`

type StoredRecord = { baseUpdatedAt?: unknown; writer?: unknown; revision?: unknown; writtenAt?: unknown; cv?: unknown }

/**
 * Pending edits in a Web Storage (`localStorage` in the browser): it keeps
 * them when the tab closes, and the next tab can read them. The CV is read
 * with the stored-CV reader (`migrateCV`), so broken or newer data is left out.
 */
export function createPendingEditStore(storage: PendingEditStorage, context: StoredCVContext): PendingEditStore {
  function keysOf(cvId: string): string[] {
    const prefix = cvKeyPrefix(cvId)
    const keys: string[] = []
    try {
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index)
        if (key?.startsWith(prefix)) keys.push(key)
      }
    } catch {
      // The storage is blocked: there is nothing to read.
    }
    return keys
  }

  function readRecord(key: string): StoredRecord | null {
    try {
      const text = storage.getItem(key)
      if (text === null) return null
      const record: unknown = JSON.parse(text)
      return typeof record === 'object' && record !== null ? (record as StoredRecord) : null
    } catch {
      return null
    }
  }

  function readEdit(cvId: string, key: string): StoredPendingEdit | null {
    const record = readRecord(key)
    if (!record) return null
    const { baseUpdatedAt, writer, revision, writtenAt } = record
    if (typeof baseUpdatedAt !== 'string' || typeof writer !== 'string') return null
    if (typeof revision !== 'string' || typeof writtenAt !== 'string') return null
    const cv = readStoredCV(cvId, record.cv, context)
    return cv ? { cv, baseUpdatedAt, writer, revision, writtenAt } : null
  }

  function removeKey(key: string) {
    try {
      storage.removeItem(key)
    } catch {
      // The storage is blocked: nothing to remove.
    }
  }

  return {
    list(cvId) {
      return keysOf(cvId)
        .map((key) => readEdit(cvId, key))
        .filter((edit): edit is StoredPendingEdit => edit !== null)
        .sort((a, b) => (a.writtenAt === b.writtenAt ? 0 : a.writtenAt > b.writtenAt ? -1 : 1))
    },
    write({ cv, baseUpdatedAt, writer }) {
      try {
        const record = { baseUpdatedAt, writer, revision: context.newId(), writtenAt: context.now(), cv }
        storage.setItem(pendingEditKey(cv.id, writer), JSON.stringify(record))
        return true
      } catch {
        return false
      }
    },
    remove(cvId, writer, revision) {
      const key = pendingEditKey(cvId, writer)
      if (revision !== undefined && readRecord(key)?.revision !== revision) return
      removeKey(key)
    },
    discard(cvId) {
      keysOf(cvId).forEach(removeKey)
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
    key: (index) => Array.from(items.keys())[index] ?? null,
    get length() {
      return items.size
    },
    get size() {
      return items.size
    },
  }
}
