import { useRouter } from '@tanstack/react-router'
import { useCallback, type ReactNode } from 'react'
import { UndoRemovals } from '~/ui/removal/UndoRemovals'

/**
 * `UndoRemovals` bound to the app: the router closes the message when the
 * path changes (another route or another CV), so a delete of one place is
 * never restored from another. With no router (a component test), the
 * message stays until it is dismissed or replaced.
 */
export function UndoRemovalHost({ children }: { children: ReactNode }) {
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
    <UndoRemovals subscribeToLeave={subscribeToLeave}>
      {children}
    </UndoRemovals>
  )
}
