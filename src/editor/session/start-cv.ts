import type { CV } from '~/cv'
import type { CVCreator, CVReader, LegacyCVMoveResult } from '~/storage'

/**
 * The id of the blank CV that the app makes when there is no CV. It is
 * fixed, so two starts at the same time (two tabs, or a React effect that
 * runs twice) make one CV: the second `create` finds it (`exists`).
 */
export const FIRST_CV_ID = 'first-cv'

export type StartCVOptions = {
  repository: Pick<CVReader, 'list' | 'get'> & CVCreator
  legacyMove: LegacyCVMoveResult
  /** Makes a blank CV, for a user who has no CV yet. */
  createBlankCV: () => CV
}

/**
 * The id of the CV that the editor opens when the URL names no CV: the CV
 * that the move of the old data just made, else the most recently changed
 * CV, else one new blank CV (which is stored first, so the editor can load it).
 */
export async function chooseStartCV({ repository, legacyMove, createBlankCV }: StartCVOptions): Promise<string> {
  if (legacyMove.status === 'moved') return legacyMove.cv.id
  const [latest] = await repository.list()
  if (latest) return latest.id
  const first: CV = { ...createBlankCV(), id: FIRST_CV_ID }
  if ((await repository.create(first)) === 'created') return first.id
  // Made at the same time by another start: open that one.
  if (await repository.get(FIRST_CV_ID)) return FIRST_CV_ID
  // The id holds a record that cannot be read (for example of a newer version): keep it, make another CV.
  const other = createBlankCV()
  await repository.create(other)
  return other.id
}
