import { createId } from '~/cv'
import type { CVRepository } from '~/storage/cv-repository'
import { openCVDatabase } from '~/storage/indexeddb/cv-database'
import { IndexedDBCVRepository } from '~/storage/indexeddb/indexeddb-cv-repository'
import { moveLegacyCV, type LegacyCVMoveResult, type LegacyCVSource } from '~/storage/legacy-cv-move'
import { requestPersistentStorage, type PersistentStorageResult } from '~/storage/persistent-storage'
import type { StoredCVContext } from '~/storage/stored-cv'

export type BrowserStorage = {
  repository: CVRepository
  legacyMove: LegacyCVMoveResult
  persistence: PersistentStorageResult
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
 * globals. It opens the IndexedDB repository, moves the old `localStorage`
 * CV into it, and asks for persistent storage. Call it in the browser only
 * (not in a loader or in server code). Rejects when IndexedDB cannot be opened.
 */
export async function startBrowserStorage(): Promise<BrowserStorage> {
  const context: StoredCVContext = {
    now: () => new Date().toISOString(),
    newId: createId,
    locale: navigator.language,
  }
  const persistence = requestPersistentStorage(navigator.storage)
  const repository = new IndexedDBCVRepository(await openCVDatabase(indexedDB), context)
  const legacyMove = await moveLegacyCV({ source: legacySource(), repository, context })
  return { repository, legacyMove, persistence: await persistence }
}
