/**
 * The storage module: saved CVs behind a small repository interface.
 * No React. Only `browser-storage.ts` uses browser globals.
 */

// The interface. Depend on these types, not on an implementation.
export type { CVReader, CVRepository, CVWriter } from '~/storage/cv-repository'
export type { StoredCVContext } from '~/storage/stored-cv'

// Implementations
export { IndexedDBCVRepository } from '~/storage/indexeddb/indexeddb-cv-repository'
export { CV_DATABASE_NAME, openCVDatabase } from '~/storage/indexeddb/cv-database'
export { InMemoryCVRepository, type InMemoryCVRepositoryOptions } from '~/storage/in-memory-cv-repository'

// Move of the old single CV
export {
  LEGACY_CV_ID,
  LEGACY_STORAGE_KEY,
  moveLegacyCV,
  type LegacyCVMoveOptions,
  type LegacyCVMoveResult,
  type LegacyCVSource,
} from '~/storage/legacy-cv-move'

// Persistent storage
export {
  requestPersistentStorage,
  type PersistentStorageManager,
  type PersistentStorageResult,
} from '~/storage/persistent-storage'

// The browser edge
export { startBrowserStorage, type BrowserStorage } from '~/storage/browser-storage'
