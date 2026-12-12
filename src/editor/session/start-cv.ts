import type { CV } from '~/cv'
import type { CVCreator, CVReader, LegacyCVMoveResult } from '~/storage'

export type StartCVOptions = {
  repository: Pick<CVReader, 'list'> & CVCreator
  legacyMove: LegacyCVMoveResult
  /** Makes a blank CV, for a user who has no CV yet. */
  createBlankCV: () => CV
}

/**
 * The id of the CV that the editor opens when the URL names no CV: the CV
 * that the move of the old data just made, else the most recently changed
 * CV, else a new blank CV (which is stored first, so the editor can load it).
 */
export async function chooseStartCV({ repository, legacyMove, createBlankCV }: StartCVOptions): Promise<string> {
  if (legacyMove.status === 'moved') return legacyMove.cv.id
  const [latest] = await repository.list()
  if (latest) return latest.id
  const blank = createBlankCV()
  await repository.create(blank)
  return blank.id
}
