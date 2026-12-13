import { useCallback, useState } from 'react'
import { useChangeFeedServices, useRepositoryServices } from '~/app/app-services'
import type { CV } from '~/cv'
import { storeNewCV } from '~/cv-list/cv-list-commands'

export type CreateCV = {
  /** Stores the new CV, tells the other tabs, then calls `onCreated` with its id. */
  create(cv: CV): Promise<void>
  /** True while a CV is being stored: the choices are disabled, so one click makes one CV. */
  busy: boolean
  failed: boolean
}

export function useCreateCV(onCreated: (cvId: string) => void): CreateCV {
  const { repository } = useRepositoryServices()
  const { changes } = useChangeFeedServices()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const create = useCallback(
    async (cv: CV) => {
      setBusy(true)
      setFailed(false)
      try {
        const stored = await storeNewCV(repository, cv)
        changes.publish({ cvId: stored.id, updatedAt: stored.updatedAt })
        onCreated(stored.id)
      } catch {
        setFailed(true)
      } finally {
        setBusy(false)
      }
    },
    [repository, changes, onCreated],
  )

  return { create, busy, failed }
}
