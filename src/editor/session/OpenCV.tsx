import type { ReactNode } from 'react'
import { useSessionServices } from '~/editor/services/editor-services'
import { EditorSession } from '~/editor/session/EditorSession'
import { StatusMessage } from '~/editor/ui/StatusMessage'
import { useAsync } from '~/editor/ui/use-async'

type OpenCVProps = {
  cvId: string
  /** What to show when there is no CV with this id (for example a link to start). */
  notFound: ReactNode
}

/** Loads the CV with this id from the repository and opens the editor for it. */
export function OpenCV({ cvId, notFound }: OpenCVProps) {
  const { repository } = useSessionServices()
  const loaded = useAsync(() => repository.get(cvId), [repository, cvId])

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
