/**
 * The storage module: saved CVs behind a small repository interface.
 * No React. Only `browser-storage.ts` uses browser globals.
 */

// The interface. Depend on these types, not on an implementation.
export type {
  ConditionalSaveResult,
  CreateResult,
  CVConditionalWriter,
  CVCreator,
  CVReader,
  CVRecordIds,
  CVRepository,
  CVWriter,
} from '~/storage/cv-repository'
export type { StoredCVContext } from '~/storage/stored-cv'

// Implementations
export { IndexedDBCVRepository } from '~/storage/indexeddb/indexeddb-cv-repository'
export {
  CV_DATABASE_NAME,
  CVDatabaseTimeoutError,
  openCVDatabase,
  type Deadline,
  type OpenCVDatabaseOptions,
} from '~/storage/indexeddb/cv-database'
export { InMemoryCVRepository, type InMemoryCVRepositoryOptions } from '~/storage/in-memory-cv-repository'

// Move of the old single CV
export {
  LEGACY_STORAGE_KEY,
  legacyCVId,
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

// Unsaved edits written ahead when the page goes away
export {
  createMemoryPendingEditStorage,
  createPendingEditStore,
  type PendingEdit,
  type PendingEditEntries,
  type PendingEditEntry,
  type PendingEditStorage,
  type PendingEditStore,
  type StoredPendingEdit,
} from '~/storage/pending-edit-store'
export { PENDING_EDIT_GRACE_MS, sweepPendingEdits, type PendingEditSweepOptions } from '~/storage/pending-edit-sweep'

// The browser edge
export {
  requestBrowserPersistentStorage,
  startBrowserStorage,
  type BrowserStorage,
  type BrowserStorageOptions,
} from '~/storage/browser-storage'
