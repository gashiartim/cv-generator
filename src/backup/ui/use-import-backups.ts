import { useCallback, useState } from 'react'
import { useAnalytics, useChangeFeedServices, useNewCVServices, useRepositoryServices } from '~/app/app-services'
import type { ChosenFile } from '~/backup/chosen-file'
import { importBackupFiles, type ImportOutcome } from '~/backup/import-backup'
import { importSummaryText } from '~/backup/import-messages'
import { useAnnounce } from '~/ui/announcer'

export type ImportBackups = {
  importFiles(files: readonly ChosenFile[]): Promise<void>
  /** The outcomes of the last import, until `clear`. */
  outcomes: readonly ImportOutcome[] | null
  clear(): void
  busy: boolean
}

/**
 * The import of Backup files as new CVs, bound to the app services. Each new
 * CV is told to the other tabs and lists (change feed); the summary is
 * announced.
 */
export function useImportBackups(): ImportBackups {
  const { repository } = useRepositoryServices()
  const { clock, newId, locale } = useNewCVServices()
  const { changes } = useChangeFeedServices()
  const announce = useAnnounce()
  const analytics = useAnalytics()
  const [outcomes, setOutcomes] = useState<readonly ImportOutcome[] | null>(null)
  const [busy, setBusy] = useState(false)

  const importFiles = useCallback(
    async (files: readonly ChosenFile[]) => {
      setBusy(true)
      setOutcomes(null)
      const result = await importBackupFiles(files, { repository, context: { now: clock.now(), newId, locale } })
      for (const outcome of result) {
        if (outcome.status !== 'imported') continue
        changes.publish({ cvId: outcome.cv.id, updatedAt: outcome.cv.updatedAt })
        analytics.event('backup-imported')
      }
      setOutcomes(result)
      setBusy(false)
      announce(importSummaryText(result))
    },
    [repository, clock, newId, locale, changes, announce, analytics],
  )

  const clear = useCallback(() => setOutcomes(null), [])

  return { importFiles, outcomes, clear, busy }
}
