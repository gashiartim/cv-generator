import { useEffect } from 'react'
import { usePersistenceServices } from '~/app/app-services'

/**
 * Asks the browser to keep the saved CVs when the screen mounts. Use it only
 * on a screen where the user has created or opened a CV (the editor), so a
 * first visit (the landing page) never gets a permission prompt.
 */
export function useRequestPersistentStorage(): void {
  const { requestPersistentStorage } = usePersistenceServices()
  useEffect(() => {
    void requestPersistentStorage()
  }, [requestPersistentStorage])
}
