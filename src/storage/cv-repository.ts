import type { CV } from '~/cv'

/**
 * Reads saved CVs. Stored data that is corrupt, of an unknown version or of a
 * newer version is not returned: `list` leaves it out and `get` gives null.
 * Stored CVs of an older schema version come back migrated to the current one.
 * The returned CVs are copies: a change to them does not change the store.
 */
export interface CVReader {
  /** All readable CVs, the most recently updated first. */
  list(): Promise<CV[]>
  get(id: string): Promise<CV | null>
}

/**
 * Changes saved CVs. The promise resolves only after the change is
 * committed, so a resolved `save` confirms that the CV is stored.
 */
export interface CVWriter {
  /** Adds the CV, or replaces the stored CV with the same id. Stores a copy. */
  save(cv: CV): Promise<void>
  /**
   * Removes the CV and returns it (null when there was no readable CV with
   * this id). To undo the delete, save the returned CV again.
   */
  delete(id: string): Promise<CV | null>
}

/**
 * Adds a CV only when no record has its id. It never replaces a stored
 * record, also not one that cannot be read (for example data of a newer
 * version). The promise resolves only after the change is committed.
 */
export interface CVCreator {
  create(cv: CV): Promise<CreateResult>
}

/** `exists`: a record with this id is stored, and it is not changed. */
export type CreateResult = 'created' | 'exists'

/**
 * Compare-and-save: replaces the stored CV only when it still has the
 * expected `updatedAt`, so a change that another tab saved in between is not
 * overwritten. The check and the write are one step (one transaction). A
 * field that a writer stores without a new `updatedAt` never goes back: the
 * save keeps the later backup time (`keepLaterBackupTime` of `~/cv`).
 */
export interface CVConditionalWriter {
  saveIfUnchanged(cv: CV, expectedUpdatedAt: string): Promise<ConditionalSaveResult>
}

/**
 * `saved`: the CV is stored. `changed`: the stored CV has a different
 * `updatedAt` (or cannot be read), and it is not changed. `missing`: no CV
 * with this id is stored (for example it was deleted), and nothing is written.
 */
export type ConditionalSaveResult = 'saved' | 'changed' | 'missing'

/**
 * The ids of all stored records, also of records that `list` and `get` leave
 * out (corrupt data, or data of a newer version): a record with one of these
 * ids exists, so its CV is not gone.
 */
export interface CVRecordIds {
  recordIds(): Promise<string[]>
}

export interface CVRepository extends CVReader, CVWriter, CVCreator, CVConditionalWriter, CVRecordIds {}
