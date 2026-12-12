import { migrateCV, type CV, type MigrationFailure } from '~/cv'
import type { CVCreator, CVReader } from '~/storage/cv-repository'
import { fingerprint } from '~/storage/legacy-cv-fingerprint'
import type { StoredCVContext } from '~/storage/stored-cv'

/** The `localStorage` key of the old single-CV version of the app. */
export const LEGACY_STORAGE_KEY = 'craftcv:state'

/**
 * The id of the CV that the move makes from the old data `text`. The id
 * comes from the text, so:
 * - the same old data always gives the same id, and the move never saves it twice;
 * - changed old data (for example from a tab of the old version that is still
 *   open) gives a new id, so it becomes a new CV and is never lost.
 */
export function legacyCVId(text: string): string {
  return `legacy-${fingerprint(text)}`
}

/** The part of the Web Storage API that the move uses. Pass `localStorage`. */
export type LegacyCVSource = Pick<Storage, 'getItem' | 'removeItem'>

export type LegacyCVMoveOptions = {
  source: LegacyCVSource
  repository: Pick<CVReader, 'get'> & CVCreator
  context: StoredCVContext
}

export type LegacyCVMoveResult =
  /** The old CV is now a CV in the repository, and the old key is removed. */
  | { status: 'moved'; cv: CV }
  /** An earlier move saved this same old data, but the old key stayed. The old key is now removed. */
  | { status: 'already-moved' }
  /** There is no old data (or the old storage cannot be read). */
  | { status: 'no-legacy-data' }
  /** The old data is not a readable CV. It is kept. */
  | { status: 'unreadable'; reason: MigrationFailure | 'invalid-json' }
  /** The repository failed, or the new CV was not confirmed. The old data is kept, so a later start tries again. */
  | { status: 'storage-failed'; error: unknown }

function readLegacyItem(source: LegacyCVSource): string | null {
  try {
    return source.getItem(LEGACY_STORAGE_KEY)
  } catch {
    return null
  }
}

function parseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) as unknown }
  } catch {
    return { ok: false }
  }
}

/**
 * Removes the old key only when it still holds the text that was moved. A tab
 * of the old version can write new data at any time: that data stays for the
 * next start.
 */
function removeMovedItem(source: LegacyCVSource, movedText: string): void {
  try {
    if (source.getItem(LEGACY_STORAGE_KEY) === movedText) source.removeItem(LEGACY_STORAGE_KEY)
  } catch {
    // The CV is safe in the repository. A later start sees `already-moved`.
  }
}

/**
 * Moves the CV of the old version (`localStorage`, key `craftcv:state`) into
 * the repository: it converts the data with the migration chain, adds it as
 * a new CV (it never replaces a stored CV), reads it back to confirm the
 * save, and only then removes the old key. Run it on each start: it is safe
 * to run again and from two tabs at the same time. Never throws.
 */
export async function moveLegacyCV({ source, repository, context }: LegacyCVMoveOptions): Promise<LegacyCVMoveResult> {
  const text = readLegacyItem(source)
  if (text === null) return { status: 'no-legacy-data' }

  const parsed = parseJson(text)
  if (!parsed.ok) return { status: 'unreadable', reason: 'invalid-json' }

  const result = migrateCV(parsed.value, { now: context.now(), newId: context.newId, locale: context.locale })
  if (!result.ok) return { status: 'unreadable', reason: result.reason }

  const cv: CV = { ...result.cv, id: legacyCVId(text) }
  try {
    if ((await repository.create(cv)) === 'exists') {
      removeMovedItem(source, text)
      return { status: 'already-moved' }
    }
    if (!(await repository.get(cv.id))) {
      return { status: 'storage-failed', error: new Error('The saved CV cannot be read back') }
    }
    removeMovedItem(source, text)
    return { status: 'moved', cv }
  } catch (error) {
    return { status: 'storage-failed', error }
  }
}
