import type { BackupServices, DownloadServices } from '~/app/app-services'

/**
 * Gives a file to the user as a browser download. The file is made in the
 * browser; nothing is sent anywhere (ADR 0001).
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Some browsers start the download after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** `DownloadServices.savePdf` in the browser. */
export const downloadPdf: DownloadServices['savePdf'] = (bytes, fileName) =>
  downloadBlob(new Blob([bytes.slice()], { type: 'application/pdf' }), fileName)

/** `BackupServices.saveBackupFile` in the browser: the JSON text of a Backup file. */
export const downloadBackupFile: BackupServices['saveBackupFile'] = (text, fileName) =>
  downloadBlob(new Blob([text], { type: 'application/json' }), fileName)
