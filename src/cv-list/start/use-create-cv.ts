import { useCallback, useState } from 'react'
import { useChangeFeedServices, useRepositoryServices } from '~/app/app-services'
import type { StoreNewCV } from '~/cv-list/start/start-choice'

export type CreateCV = {
  /** Runs the store step of a choice, tells the other tabs, then calls `onCreated` with the id of the stored CV. */
  create(store: StoreNewCV): Promise<void>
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
    async (store: StoreNewCV) => {
      setBusy(true)
      setFailed(false)
      try {
        const stored = await store(repository)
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
