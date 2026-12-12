import type { ReactNode } from 'react'
import { useSessionServices, useStorageServices } from '~/app/app-services'
import { EditorSession } from '~/editor/session/EditorSession'
import { StatusMessage } from '~/ui/StatusMessage'
import { useAsync } from '~/ui/use-async'

type OpenCVProps = {
  cvId: string
  /** What to show when there is no CV with this id (for example a link to start). */
  notFound: ReactNode
}

/**
 * Loads the CV with this id and opens the editor for it. It first waits for
 * the saves of an editor of the same CV that just closed, so it loads the
 * last saved version.
 */
export function OpenCV({ cvId, notFound }: OpenCVProps) {
  const { repository } = useStorageServices()
  const { saveTracker } = useSessionServices()
  const loaded = useAsync(async () => {
    await saveTracker.settled(cvId)
    return repository.get(cvId)
  }, [repository, saveTracker, cvId])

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
