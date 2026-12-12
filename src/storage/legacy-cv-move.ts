import { migrateCV, type CV, type MigrationFailure } from '~/cv'
import type { CVReader, CVWriter } from '~/storage/cv-repository'
import type { StoredCVContext } from '~/storage/stored-cv'

/** The `localStorage` key of the old single-CV version of the app. */
export const LEGACY_STORAGE_KEY = 'craftcv:state'

/**
 * The id of the CV that the move makes. A fixed id makes the move safe to
 * run again: when a CV with this id exists, the move does not save a second copy.
 */
export const LEGACY_CV_ID = 'legacy-cv'

/** The part of the Web Storage API that the move uses. Pass `localStorage`. */
export type LegacyCVSource = Pick<Storage, 'getItem' | 'removeItem'>

export type LegacyCVMoveOptions = {
  source: LegacyCVSource
  repository: CVReader & CVWriter
  context: StoredCVContext
}

export type LegacyCVMoveResult =
  /** The old CV is now the CV with id LEGACY_CV_ID, and the old key is removed. */
  | { status: 'moved'; cv: CV }
  /** An earlier move saved the CV, but the old key stayed. The old key is now removed. */
  | { status: 'already-moved' }
  /** There is no old data (or the old storage cannot be read). */
  | { status: 'no-legacy-data' }
  /** The old data is not a readable CV. It is kept. */
  | { status: 'unreadable'; reason: MigrationFailure | 'invalid-json' }
  /** The repository failed, or the new save was not confirmed. The old data is kept, so a later start tries again. */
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

function removeLegacyItem(source: LegacyCVSource): void {
  try {
    source.removeItem(LEGACY_STORAGE_KEY)
  } catch {
    // The CV is safe in the repository. A later start sees `already-moved`.
  }
}

/**
 * Moves the CV of the old version (`localStorage`, key `craftcv:state`) into
 * the repository: it converts the data with the migration chain, saves it,
 * reads it back to confirm the save, and only then removes the old key.
 * Run it on each start: it is safe to run again. Never throws.
 */
export async function moveLegacyCV({ source, repository, context }: LegacyCVMoveOptions): Promise<LegacyCVMoveResult> {
  const text = readLegacyItem(source)
  if (text === null) return { status: 'no-legacy-data' }

  const parsed = parseJson(text)
  if (!parsed.ok) return { status: 'unreadable', reason: 'invalid-json' }

  try {
    if (await repository.get(LEGACY_CV_ID)) {
      removeLegacyItem(source)
      return { status: 'already-moved' }
    }

    const result = migrateCV(parsed.value, { now: context.now(), newId: context.newId, locale: context.locale })
    if (!result.ok) return { status: 'unreadable', reason: result.reason }

    const cv: CV = { ...result.cv, id: LEGACY_CV_ID }
    await repository.save(cv)
    if (!(await repository.get(LEGACY_CV_ID))) {
      return { status: 'storage-failed', error: new Error('The saved CV cannot be read back') }
    }

    removeLegacyItem(source)
    return { status: 'moved', cv }
  } catch (error) {
    return { status: 'storage-failed', error }
  }
}
