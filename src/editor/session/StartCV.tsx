import { useEffect } from 'react'
import { createCV } from '~/cv'
import { useSessionServices } from '~/editor/services/editor-services'
import { chooseStartCV } from '~/editor/session/start-cv'
import { StatusMessage } from '~/editor/ui/StatusMessage'
import { useAsync } from '~/editor/ui/use-async'

/** Chooses the CV to open when the URL names none (see `chooseStartCV`), then calls `onChosen`. */
export function StartCV({ onChosen }: { onChosen: (cvId: string) => void }) {
  const { repository, legacyMove, clock, newId, locale } = useSessionServices()
  const chosen = useAsync(
    () =>
      chooseStartCV({
        repository,
        legacyMove,
        createBlankCV: () => createCV({ now: clock.now(), locale, newId }),
      }),
    [repository, legacyMove, clock, newId, locale],
  )

  useEffect(() => {
    if (chosen.status === 'ready') onChosen(chosen.value)
  }, [chosen, onChosen])

  if (chosen.status === 'failed') {
    return (
      <StatusMessage tone="error" title="Your CV could not be opened">
        {String(chosen.error)}
      </StatusMessage>
    )
  }
  return <StatusMessage tone="loading" title="Opening your CV…" />
}
