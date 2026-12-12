import type { BackupServices } from '~/app/app-services'

/**
 * The browser implementation of `BackupServices.saveBackupFile`: a download
 * of the JSON text. The file is made in the browser; nothing is sent anywhere
 * (ADR 0001).
 */
export const downloadBackupFile: BackupServices['saveBackupFile'] = (text, fileName) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Some browsers start the download after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
