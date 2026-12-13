import { useMemo, useState, type ReactNode } from 'react'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { createBrowserServices, openBrowserStorage } from '~/app/browser-services'
import { StatusMessage } from '~/ui/StatusMessage'
import { primaryButtonClass } from '~/ui/styles'
import { useAsync } from '~/ui/use-async'

/**
 * Starts the browser services (after mount, so never on the server) and
 * gives them to the children, with the app feedback (announcer, delete
 * handling). Any route that works with saved CVs mounts it. With `quiet`,
 * it shows nothing while the storage opens or when it cannot open (for a
 * part of a page that only reads, such as the landing page check).
 */
export function BrowserServicesBoundary({ children, quiet = false }: { children: ReactNode; quiet?: boolean }) {
  const [attempt, setAttempt] = useState(0)
  const storage = useAsync(openBrowserStorage, [attempt])
  const services = useMemo(() => (storage.status === 'ready' ? createBrowserServices(storage.value) : null), [storage])

  if (quiet && !services) return null
  if (storage.status === 'failed') {
    return (
      <StatusMessage tone="error" title="CraftCV cannot open its storage in this browser">
        <p>
          CraftCV keeps your CVs in this browser. A private window or blocked site data can prevent this. Your data is
          not changed.
        </p>
        <button type="button" className={`${primaryButtonClass} mt-4`} onClick={() => setAttempt((value) => value + 1)}>
          Try again
        </button>
      </StatusMessage>
    )
  }
  if (!services) return <StatusMessage tone="loading" title="Opening your CVs…" />
  return (
    <AppServicesProvider services={services}>
      <AppFeedback>{children}</AppFeedback>
    </AppServicesProvider>
  )
}
