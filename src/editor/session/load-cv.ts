import type { CV } from '~/cv'
import type { CVReader, CVRecordIds, PendingEditStore } from '~/storage'

export type LoadCVStorage = {
  repository: Pick<CVReader, 'get'> & CVRecordIds
  pendingEdits: Pick<PendingEditStore, 'discard'>
}

/**
 * Reads the CV that the editor opens. When no record has this id (the CV
 * was deleted), it also removes the pending edits of that id: no editor can
 * recover them, and no content of a deleted CV stays in the browser. A record
 * that cannot be read here (a newer version) keeps its pending edits.
 */
export async function loadCV({ repository, pendingEdits }: LoadCVStorage, cvId: string): Promise<CV | null> {
  const cv = await repository.get(cvId)
  if (cv) return cv
  if (!(await repository.recordIds()).includes(cvId)) pendingEdits.discard(cvId)
  return null
}
