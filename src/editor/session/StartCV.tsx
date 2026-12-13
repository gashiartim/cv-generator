import { useEffect } from 'react'
import { useLegacyMoveServices, useRepositoryServices } from '~/app/app-services'
import { chooseStartCV, type StartChoice } from '~/editor/session/start-cv'
import { StatusMessage } from '~/ui/StatusMessage'
import { useAsync } from '~/ui/use-async'

/** Chooses where `/editor` with no CV id goes (see `chooseStartCV`), then calls `onChosen`. */
export function StartCV({ onChosen }: { onChosen: (choice: StartChoice) => void }) {
  const { repository } = useRepositoryServices()
  const { legacyMove } = useLegacyMoveServices()
  const chosen = useAsync(() => chooseStartCV({ repository, legacyMove }), [repository, legacyMove])

  useEffect(() => {
    if (chosen.status === 'ready') onChosen(chosen.value)
  }, [chosen, onChosen])

  if (chosen.status === 'failed') {
    return (
      <StatusMessage tone="error" title="Your CVs could not be read">
        {String(chosen.error)}
      </StatusMessage>
    )
  }
  return <StatusMessage tone="loading" title="Opening your CV…" />
}
