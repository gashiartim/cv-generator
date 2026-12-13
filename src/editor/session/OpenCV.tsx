import type { ReactNode } from 'react'
import { usePendingEditServices, useRepositoryServices, useSaveTrackerServices, useTimerServices } from '~/app/app-services'
import { EditorSession } from '~/editor/session/EditorSession'
import { loadCV } from '~/editor/session/load-cv'
import { StatusMessage } from '~/ui/StatusMessage'
import { useAsync } from '~/ui/use-async'

/** The longest wait for the saves of a closed editor of the same CV. */
export const SETTLE_TIMEOUT_MS = 3000

type OpenCVProps = {
  cvId: string
  /** What to show when there is no CV with this id (for example a link to start). */
  notFound: ReactNode
}

/**
 * Loads the CV with this id and opens the editor for it. It first waits for
 * the saves of an editor of the same CV that just closed (at most
 * `SETTLE_TIMEOUT_MS`), so it loads the last saved version. For a deleted CV
 * it shows `notFound` and removes the pending edits of that id (`loadCV`).
 */
export function OpenCV({ cvId, notFound }: OpenCVProps) {
  const { repository } = useRepositoryServices()
  const { pendingEdits } = usePendingEditServices()
  const { saveTracker } = useSaveTrackerServices()
  const { timers } = useTimerServices()
  const loaded = useAsync(async () => {
    // A save that never ends (a stuck database) must not block the editor. A late save is safe:
    // compare-and-save turns it into a conflict, not a loss.
    await Promise.race([saveTracker.settled(cvId), new Promise<void>((resolve) => timers.setTimeout(resolve, SETTLE_TIMEOUT_MS))])
    return loadCV({ repository, pendingEdits }, cvId)
  }, [repository, pendingEdits, saveTracker, timers, cvId])

  if (loaded.status === 'loading') return <StatusMessage tone="loading" title="Opening your CV…" />
  if (loaded.status === 'failed') {
    return (
      <StatusMessage tone="error" title="Your CV could not be opened">
        {String(loaded.error)}
      </StatusMessage>
    )
  }
  if (!loaded.value) return <>{notFound}</>
  // A new key gives a new editor store for each CV.
  return <EditorSession key={loaded.value.id} cv={loaded.value} />
}
