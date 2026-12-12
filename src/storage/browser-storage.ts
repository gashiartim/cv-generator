import { createId } from '~/cv'
import type { CVRepository } from '~/storage/cv-repository'
import { openCVDatabase, type Deadline } from '~/storage/indexeddb/cv-database'
import { IndexedDBCVRepository } from '~/storage/indexeddb/indexeddb-cv-repository'
import { moveLegacyCV, type LegacyCVMoveResult, type LegacyCVSource } from '~/storage/legacy-cv-move'
import { requestPersistentStorage, type PersistentStorageResult } from '~/storage/persistent-storage'
import type { StoredCVContext } from '~/storage/stored-cv'

export type BrowserStorage = {
  repository: CVRepository
  legacyMove: LegacyCVMoveResult
}

/** How long the app waits for the database before it shows an error. */
const OPEN_TIMEOUT_MS = 10_000

const openDeadline: Deadline = (onExpire) => {
  const timer = setTimeout(onExpire, OPEN_TIMEOUT_MS)
  return () => clearTimeout(timer)
}

const NO_LEGACY_SOURCE: LegacyCVSource = { getItem: () => null, removeItem: () => undefined }

/** `localStorage` throws a SecurityError when the user blocks site data. */
function legacySource(): LegacyCVSource {
  try {
    return localStorage
  } catch {
    return NO_LEGACY_SOURCE
  }
}

/**
 * The edge of the storage module: the one place that uses the browser
 * globals. It opens the IndexedDB repository and moves the old `localStorage`
 * CV into it. It does not ask for persistent storage: that is a separate step
 * (`requestBrowserPersistentStorage`). Call it in the browser only (not in a
 * loader or in server code). Rejects when IndexedDB cannot be opened
 * (`CVDatabaseTimeoutError` when the open takes too long).
 */
export async function startBrowserStorage(): Promise<BrowserStorage> {
  const context: StoredCVContext = {
    now: () => new Date().toISOString(),
    newId: createId,
    locale: navigator.language,
  }
  const repository = new IndexedDBCVRepository(await openCVDatabase(indexedDB, { deadline: openDeadline }), context)
  const legacyMove = await moveLegacyCV({ source: legacySource(), repository, context })
  return { repository, legacyMove }
}

/**
 * Asks the browser to keep the app data (ADR 0001). Separate from the start,
 * because some browsers (Firefox) show a permission prompt: call it only after
 * the user has created or opened a CV, never for a first visit. Never throws.
 */
export function requestBrowserPersistentStorage(): Promise<PersistentStorageResult> {
  return requestPersistentStorage(typeof navigator === 'undefined' ? undefined : navigator.storage)
}
