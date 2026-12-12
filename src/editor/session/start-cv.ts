import type { CVReader, LegacyCVMoveResult } from '~/storage'

/** Where `/editor` with no CV id goes. */
export type StartChoice =
  /** The CV that the move of the old data just made: the editor opens it and tells the user. */
  | { kind: 'open'; cvId: string }
  /** The user has CVs: the CV list. */
  | { kind: 'cv-list' }
  /** The user has no CV: the start screen (blank CV or example CV). */
  | { kind: 'start-screen' }

export type StartCVOptions = {
  repository: Pick<CVReader, 'list'>
  legacyMove: LegacyCVMoveResult
}

/**
 * The screen for `/editor` with no CV id (for example the old wizard URLs):
 * the CV that the move of the old data just made, else the CV list when the
 * user has CVs, else the start screen. It never makes a CV: a new CV starts
 * from the start screen, on the user's choice.
 */
export async function chooseStartCV({ repository, legacyMove }: StartCVOptions): Promise<StartChoice> {
  if (legacyMove.status === 'moved') return { kind: 'open', cvId: legacyMove.cv.id }
  const cvs = await repository.list()
  return cvs.length > 0 ? { kind: 'cv-list' } : { kind: 'start-screen' }
}
