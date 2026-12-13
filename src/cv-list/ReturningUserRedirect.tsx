import { useEffect } from 'react'
import { useRepositoryServices } from '~/app/app-services'
import { useAsync } from '~/ui/use-async'

/**
 * Calls `onReturning` when the user has saved CVs (a returning user goes to
 * the CV list). It shows nothing: a visitor with no CVs stays where they are.
 */
export function ReturningUserRedirect({ onReturning }: { onReturning: () => void }) {
  const { repository } = useRepositoryServices()
  const list = useAsync(() => repository.list(), [repository])

  useEffect(() => {
    if (list.status === 'ready' && list.value.length > 0) onReturning()
  }, [list, onReturning])

  return null
}
