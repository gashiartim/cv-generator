import { BACKUP_FILE_TYPE } from '~/backup/backup-file'
import type { SaveBackupFile } from '~/backup/export-backup'

/**
 * The browser implementation of `SaveBackupFile`: a download of the JSON
 * text. The file is made in the browser; nothing is sent anywhere (ADR 0001).
 * Only the app edge (`src/app/browser-services.ts`) uses it.
 */
export const downloadBackupFile: SaveBackupFile = (text, fileName) => {
  const url = URL.createObjectURL(new Blob([text], { type: BACKUP_FILE_TYPE }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Some browsers start the download after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
