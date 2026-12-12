import { duplicateCV, renameCV, touchCV, type CV, type IdFactory } from '~/cv'
import type { CVConditionalWriter, CVCreator, CVWriter } from '~/storage'

/**
 * The changes that the CV list makes to saved CVs. Each one takes the
 * smallest repository interface it needs. No React.
 */

/** A timestamp after `previous`, so a change always gives the CV a new `updatedAt`. */
export function laterTimestamp(now: string, previous: string): string {
  if (now > previous) return now
  const previousMs = Date.parse(previous)
  return Number.isNaN(previousMs) ? now : new Date(previousMs + 1).toISOString()
}

/** Stores a new CV (insert only). Rejects when its id is taken, so nothing is overwritten. */
export async function storeNewCV(repository: CVCreator, cv: CV): Promise<CV> {
  if ((await repository.create(cv)) === 'exists') throw new Error('A CV with this id is already stored')
  return cv
}

export type RenameResult =
  | { status: 'renamed'; cv: CV }
  /** The name is empty or the same: nothing is stored. */
  | { status: 'unchanged' }
  /** Another tab saved this CV after the list loaded it. Nothing is stored. */
  | { status: 'changed' }
  /** The CV was deleted (for example in another tab). */
  | { status: 'missing' }

/**
 * Renames a saved CV with a compare-and-save on its `updatedAt`, so a change
 * that another tab (for example an editor) saved in between is never lost.
 */
export async function renameStoredCV(
  repository: CVConditionalWriter,
  cv: CV,
  name: string,
  now: string,
): Promise<RenameResult> {
  const trimmed = name.trim()
  const renamed = trimmed ? renameCV(cv, trimmed) : cv
  if (renamed === cv) return { status: 'unchanged' }
  const toSave = touchCV(renamed, laterTimestamp(now, cv.updatedAt))
  const result = await repository.saveIfUnchanged(toSave, cv.updatedAt)
  return result === 'saved' ? { status: 'renamed', cv: toSave } : { status: result }
}

/** Stores a full, independent copy of the CV (new ids, " (copy)" name) and returns it. */
export async function duplicateStoredCV(
  repository: CVCreator,
  cv: CV,
  { now, newId }: { now: string; newId: IdFactory },
): Promise<CV> {
  return storeNewCV(repository, duplicateCV(cv, { now, newId }))
}

/** Removes the CV. Returns the removed CV (to save it again for an undo), or null when it was already gone. */
export function deleteStoredCV(repository: Pick<CVWriter, 'delete'>, cvId: string): Promise<CV | null> {
  return repository.delete(cvId)
}
