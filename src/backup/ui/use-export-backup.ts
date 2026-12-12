import { useCallback, useState } from 'react'
import { useBackupServices, useSessionServices, useStorageServices } from '~/app/app-services'
import { createBackupFile } from '~/backup/backup-file'
import { exportBackup } from '~/backup/export-backup'
import type { CV } from '~/cv'
import { useAnnounce } from '~/ui/announcer'

export type ExportBackupAction = {
  /**
   * Gives the Backup file of the CV to the user. With `store: true` (the CV
   * is the stored version) it also stores the backup time, which clears the
   * backup reminder, and tells the other tabs.
   */
  exportCV(cv: CV, options?: { store: boolean }): Promise<void>
  busy: boolean
}

/** The export of one CV as a Backup file, bound to the app services. */
export function useExportBackup(): ExportBackupAction {
  const { repository } = useStorageServices()
  const { clock, calendar, changes } = useSessionServices()
  const { saveBackupFile } = useBackupServices()
  const announce = useAnnounce()
  const [busy, setBusy] = useState(false)

  const exportCV = useCallback(
    async (cv: CV, { store }: { store: boolean } = { store: true }) => {
      setBusy(true)
      const now = clock.now()
      const localDate = calendar.localDate(now)
      try {
        if (!store) {
          const file = createBackupFile(cv, now, localDate)
          saveBackupFile(file.text, file.fileName)
          announce(`Backup file saved: ${file.fileName}`)
          return
        }
        const result = await exportBackup({ cv, now, localDate, save: saveBackupFile, writer: repository })
        if (result.marked === 'saved') changes.publish({ cvId: result.cv.id, updatedAt: result.cv.updatedAt })
        announce(`Backup file saved: ${result.fileName}`)
      } catch {
        announce('The Backup file could not be made. Try again.')
      } finally {
        setBusy(false)
      }
    },
    [repository, clock, calendar, changes, saveBackupFile, announce],
  )

  return { exportCV, busy }
}
