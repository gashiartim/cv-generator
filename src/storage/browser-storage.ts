import type { CVRepository } from '~/storage/cv-repository'
import { openCVDatabase, type Deadline } from '~/storage/indexeddb/cv-database'
import { IndexedDBCVRepository } from '~/storage/indexeddb/indexeddb-cv-repository'
import { moveLegacyCV, type LegacyCVMoveResult, type LegacyCVSource } from '~/storage/legacy-cv-move'
import { createMemoryPendingEditStorage, createPendingEditStore, type PendingEditStore } from '~/storage/pending-edit-store'
import { sweepPendingEdits } from '~/storage/pending-edit-sweep'
import { requestPersistentStorage, type PersistentStorageResult } from '~/storage/persistent-storage'
import type { StoredCVContext } from '~/storage/stored-cv'

export type BrowserStorage = {
  repository: CVRepository
  legacyMove: LegacyCVMoveResult
  /** The unsaved changes that editors write ahead (`localStorage`; in memory when the browser blocks site data). */
  pendingEdits: PendingEditStore
}

export type BrowserStorageOptions = {
  /** The clock, ids and locale of the app (the app edge makes them one time). */
  context: StoredCVContext
}

/** How long the app waits for the database before it shows an error. */
const OPEN_TIMEOUT_MS = 10_000

const openDeadline: Deadline = (onExpire) => {
  const timer = setTimeout(onExpire, OPEN_TIMEOUT_MS)
  return () => clearTimeout(timer)
}

const NO_LEGACY_SOURCE: LegacyCVSource = { getItem: () => null, removeItem: () => undefined }

/** `localStorage`, or null: reading it throws a SecurityError when the user blocks site data. */
function webStorage(): Storage | null {
  try {
    return localStorage
  } catch {
    return null
  }
}

/**
 * The edge of the storage module: the one place that uses the browser
 * globals. It opens the IndexedDB repository, moves the old `localStorage`
 * CV into it, opens the pending-edit store (`localStorage`) and removes the
 * pending edits that no editor can recover (`sweepPendingEdits`). It does not ask for persistent storage: that is a separate step
 * (`requestBrowserPersistentStorage`). Call it in the browser only (not in a
 * loader or in server code). Rejects when IndexedDB cannot be opened
 * (`CVDatabaseTimeoutError` when the open takes too long).
 */
export async function startBrowserStorage({ context }: BrowserStorageOptions): Promise<BrowserStorage> {
  const repository = new IndexedDBCVRepository(await openCVDatabase(indexedDB, { deadline: openDeadline }), context)
  const storage = webStorage()
  const legacyMove = await moveLegacyCV({ source: storage ?? NO_LEGACY_SOURCE, repository, context })
  const pendingEdits = createPendingEditStore(storage ?? createMemoryPendingEditStorage(), context)
  // A failed sweep does not stop the start: the next start tries again.
  await sweepPendingEdits({ pendingEdits, repository, now: context.now() }).catch(() => 0)
  return { repository, legacyMove, pendingEdits }
}

/**
 * Asks the browser to keep the app data (ADR 0001). Separate from the start,
 * because some browsers (Firefox) show a permission prompt: call it only after
 * the user has created or opened a CV, never for a first visit. Never throws.
 */
export function requestBrowserPersistentStorage(): Promise<PersistentStorageResult> {
  return requestPersistentStorage(typeof navigator === 'undefined' ? undefined : navigator.storage)
}
