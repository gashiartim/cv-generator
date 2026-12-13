import { useCallback, useState } from 'react'
import {
  useChangeFeedServices,
  useClockServices,
  useIdServices,
  usePendingEditServices,
  useRepositoryServices,
} from '~/app/app-services'
import type { CV } from '~/cv'
import { deleteStoredCV, duplicateStoredCV, renameStoredCV } from '~/cv-list/cv-list-commands'
import { useAnnounce } from '~/ui/announcer'
import { afterRestore } from '~/ui/removal/removal'
import { useReportRemoval } from '~/ui/removal/removal-reporter'

export type CVListActions = {
  /** Resolves true when the CV has the new name (or the name did not change). */
  rename(cv: CV, name: string): Promise<boolean>
  /** Resolves with the stored copy, or null when it failed. */
  duplicate(cv: CV): Promise<CV | null>
  /**
   * `index` is the position of the CV in the list. Resolves true when the CV
   * is deleted. `onRestored` runs after an undo put the CV back (for the focus).
   */
  remove(cv: CV, index: number, onRestored?: () => void): Promise<boolean>
  /** The last action that failed, for an alert. Null after the next action. */
  problem: string | null
}

/**
 * The CV list actions, bound to the app services. Each change is told to the
 * other tabs and editors (change feed), so they show it. A delete is reported
 * to the removal reporter with a `restore` that saves the CV again.
 */
export function useCVListActions(reload: () => void): CVListActions {
  const { repository } = useRepositoryServices()
  const { clock } = useClockServices()
  const { newId } = useIdServices()
  const { changes } = useChangeFeedServices()
  const { pendingEdits } = usePendingEditServices()
  const announce = useAnnounce()
  const reportRemoval = useReportRemoval()
  const [problem, setProblem] = useState<string | null>(null)

  const published = useCallback((cv: CV) => changes.publish({ cvId: cv.id, updatedAt: cv.updatedAt }), [changes])

  const fail = useCallback(
    (message: string) => {
      setProblem(message)
      reload()
    },
    [reload],
  )

  const rename = useCallback(
    async (cv: CV, name: string) => {
      setProblem(null)
      try {
        const result = await renameStoredCV(repository, cv, name, clock.now())
        if (result.status === 'renamed') {
          published(result.cv)
          announce('CV renamed')
          return true
        }
        if (result.status === 'unchanged') return true
        fail(
          result.status === 'changed'
            ? 'This CV was changed in another tab, so its name is not changed. The list now shows the latest version: try again.'
            : 'This CV was deleted in another tab.',
        )
      } catch {
        fail('The CV could not be renamed. Try again.')
      }
      return false
    },
    [repository, clock, published, announce, fail],
  )

  const duplicate = useCallback(
    async (cv: CV) => {
      setProblem(null)
      try {
        const copy = await duplicateStoredCV(repository, cv, { now: clock.now(), newId })
        published(copy)
        announce(`CV duplicated: ${copy.name}`)
        return copy
      } catch {
        fail('The CV could not be duplicated. Try again.')
        return null
      }
    },
    [repository, clock, newId, published, announce, fail],
  )

  const remove = useCallback(
    async (cv: CV, index: number, onRestored: () => void = () => undefined) => {
      setProblem(null)
      try {
        const removed = await deleteStoredCV({ repository, pendingEdits }, cv.id)
        // Already deleted in another tab: the list only needs to read again.
        if (!removed) {
          reload()
          return true
        }
        changes.publish({ cvId: removed.id, updatedAt: removed.updatedAt, deleted: true })
        reportRemoval(
          afterRestore(
            {
              noun: 'CV',
              index,
              // Insert only: a restore must never replace a CV that now has this id.
              // It restores the stored CV; unsaved changes of its editors were deleted with it.
              restore: async () => {
                const result = await repository.create(removed)
                if (result !== 'created') return false
                published(removed)
                return true
              },
            },
            onRestored,
          ),
        )
        return true
      } catch {
        fail('The CV could not be deleted. Try again.')
        return false
      }
    },
    [repository, pendingEdits, changes, published, reportRemoval, reload, fail],
  )

  return { rename, duplicate, remove, problem }
}
