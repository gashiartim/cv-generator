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

/** One stored pending edit, read without its CV (for the sweep). */
export type PendingEditEntry = {
  /** The CV id; null for a key that is not of the current format (for example one key per CV, from an earlier build). */
  readonly cvId: string | null
  /** When it was written; null when the record cannot be read. */
  readonly writtenAt: string | null
}

/** All pending edits of all CVs, for the sweep at start (`sweepPendingEdits`). Never throws. */
export interface PendingEditEntries {
  entries(): PendingEditEntry[]
  /** Removes the entry, but not when it was written again after `entries` read it (a live session). */
  removeEntry(entry: PendingEditEntry): void
}

/** The part of the Web Storage API that the pending edits use. Pass `localStorage`. */
export type PendingEditStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>

const KEY_PREFIX = 'craftcv:pending-edit:'

/** The key prefix of all pending edits of one CV. The parts are encoded, so no CV id is the start of another. */
const cvKeyPrefix = (cvId: string) => `${KEY_PREFIX}${encodeURIComponent(cvId)}:`

const pendingEditKey = (cvId: string, writer: string) => `${cvKeyPrefix(cvId)}${encodeURIComponent(writer)}`

/** The CV id of a key of the current format (`<prefix><CV id>:<writer>`, both encoded), else null. */
function cvIdOfKey(key: string): string | null {
  const parts = key.slice(KEY_PREFIX.length).split(':')
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null
  try {
    return decodeURIComponent(parts[0])
  } catch {
    return null
  }
}

type StoredRecord = { baseUpdatedAt?: unknown; writer?: unknown; revision?: unknown; writtenAt?: unknown; cv?: unknown }

function parseRecord(text: string | null): StoredRecord | null {
  if (text === null) return null
  try {
    const record: unknown = JSON.parse(text)
    return typeof record === 'object' && record !== null ? (record as StoredRecord) : null
  } catch {
    return null
  }
}

/**
 * Pending edits in a Web Storage (`localStorage` in the browser): it keeps
 * them when the tab closes, and the next tab can read them. The CV is read
 * with the stored-CV reader (`migrateCV`), so broken or newer data is left out.
 */
export function createPendingEditStore(
  storage: PendingEditStorage,
  context: StoredCVContext,
): PendingEditStore & PendingEditEntries {
  /** The key and the stored text of each entry that `entries` gave. */
  const entryRecords = new WeakMap<PendingEditEntry, { key: string; text: string | null }>()

  function readText(key: string): string | null {
    try {
      return storage.getItem(key)
    } catch {
      return null
    }
  }

  function keysOf(cvId: string): string[] {
    return keysWith(cvKeyPrefix(cvId))
  }

  function keysWith(prefix: string): string[] {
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
    return parseRecord(readText(key))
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
    entries() {
      return keysWith(KEY_PREFIX).map((key) => {
        const text = readText(key)
        const writtenAt = parseRecord(text)?.writtenAt
        const entry: PendingEditEntry = { cvId: cvIdOfKey(key), writtenAt: typeof writtenAt === 'string' ? writtenAt : null }
        entryRecords.set(entry, { key, text })
        return entry
      })
    },
    removeEntry(entry) {
      const record = entryRecords.get(entry)
      if (record && readText(record.key) === record.text) removeKey(record.key)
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
