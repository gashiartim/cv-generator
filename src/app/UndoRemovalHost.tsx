import { useRouter } from '@tanstack/react-router'
import { useCallback, type ReactNode } from 'react'
import { useSessionServices } from '~/app/app-services'
import { UndoRemovals } from '~/ui/removal/UndoRemovals'

/**
 * `UndoRemovals` bound to the app: the session timers, and the router to close
 * the message when the path changes (another route or another CV). With no
 * router (a component test), the message stays until it times out.
 */
export function UndoRemovalHost({ children }: { children: ReactNode }) {
  const { timers } = useSessionServices()
  const router = useRouter({ warn: false })
  const subscribeToLeave = useCallback(
    (listener: () => void) =>
      router
        ? router.subscribe('onResolved', (event) => {
            if (event.pathChanged) listener()
          })
        : () => undefined,
    [router],
  )
  return (
    <UndoRemovals timers={timers} subscribeToLeave={subscribeToLeave}>
      {children}
    </UndoRemovals>
  )
}
