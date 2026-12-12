import { duplicateCV, type CV, type IdFactory } from '~/cv'
import type { CVCreator, CVReader } from '~/storage'

/**
 * The id rule of an import: an import adds a new CV and never replaces one.
 * A CV whose id is free keeps it; a CV whose id is taken (the same file
 * imported again, or the CV is still in this browser) becomes an independent
 * copy with new ids and the name "<CV name> (imported)".
 */

export type ImportOptions = { now: string; newId: IdFactory }

/**
 * The CV as the import stores it: changed now (so it is first in the CV list),
 * and backed up now (the user has the file, so it needs no backup reminder).
 */
export function importedCV(cv: CV, { now }: Pick<ImportOptions, 'now'>): CV {
  return { ...cv, updatedAt: now, lastBackupAt: now }
}

/** An independent copy for a CV whose id is taken. */
export function importedCopy(cv: CV, { now, newId }: ImportOptions): CV {
  return { ...duplicateCV(cv, { now, newId, name: `${cv.name} (imported)` }), lastBackupAt: now }
}

/**
 * Stores an imported CV with `create` (insert only), as a copy when its id is
 * taken. Rejects only when the store fails; it never replaces a stored record.
 */
export async function storeImportedCV(repository: CVCreator, cv: CV, options: ImportOptions): Promise<CV> {
  const first = importedCV(cv, options)
  if ((await repository.create(first)) === 'created') return first
  const copy = importedCopy(cv, options)
  if ((await repository.create(copy)) === 'created') return copy
  throw new Error('The imported CV could not get a free id')
}

/**
 * The CV to give to an insert-only `create` that the caller owns (the start
 * screen): the CV itself when its id is free, else the copy.
 */
export async function chooseImportedCV(repository: Pick<CVReader, 'get'>, cv: CV, options: ImportOptions): Promise<CV> {
  const taken = (await repository.get(cv.id)) !== null
  return taken ? importedCopy(cv, options) : importedCV(cv, options)
}
