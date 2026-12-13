import { useCallback, useEffect, useRef, useState } from 'react'
import { useChangeFeedServices, useRepositoryServices } from '~/app/app-services'
import type { CV } from '~/cv'

export type CVListState =
  | { status: 'loading' }
  | { status: 'ready'; cvs: CV[] }
  | { status: 'failed'; error: unknown }

export type CVList = {
  state: CVListState
  /** Reads the list again. The shown list stays until the new one is read. */
  reload: () => void
}

/**
 * The saved CVs, in the order the repository gives them (the most recently
 * changed first). The list reads again when a CV is saved or deleted, in this
 * tab or in another tab (the change feed of the app services).
 */
export function useCVList(): CVList {
  const { repository } = useRepositoryServices()
  const { changes } = useChangeFeedServices()
  const [state, setState] = useState<CVListState>({ status: 'loading' })
  const latest = useRef(0)

  const reload = useCallback(() => {
    const request = ++latest.current
    repository.list().then(
      (cvs) => request === latest.current && setState({ status: 'ready', cvs }),
      (error: unknown) => request === latest.current && setState({ status: 'failed', error }),
    )
  }, [repository])

  useEffect(() => {
    reload()
    const stop = changes.subscribe(reload)
    return () => {
      stop()
      // A read that is still running is dropped.
      latest.current++
    }
  }, [reload, changes])

  return { state, reload }
}
