import { useEffect } from 'react'
import { useSessionServices, useStorageServices } from '~/app/app-services'
import { createCV } from '~/cv'
import { chooseStartCV } from '~/editor/session/start-cv'
import { StatusMessage } from '~/ui/StatusMessage'
import { useAsync } from '~/ui/use-async'

/** Chooses the CV to open when the URL names none (see `chooseStartCV`), then calls `onChosen`. */
export function StartCV({ onChosen }: { onChosen: (cvId: string) => void }) {
  const { repository, legacyMove } = useStorageServices()
  const { clock, newId, locale } = useSessionServices()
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
