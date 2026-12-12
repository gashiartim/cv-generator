import type { CV } from '~/cv'
import type { ConditionalSaveResult, CVConditionalWriter } from '~/storage'
import { createBackupFile } from '~/backup/backup-file'

/** Gives a Backup file to the user (a download in the browser). */
export type SaveBackupFile = (text: string, fileName: string) => void

export type ExportBackupOptions = {
  /** The stored CV to export (its `updatedAt` is the stored one). */
  cv: CV
  now: string
  /** The user's local date of `now`, "YYYY-MM-DD" (for the file name). */
  localDate: string
  save: SaveBackupFile
  /** Stores the backup time. */
  writer: CVConditionalWriter
}

export type ExportBackupResult = {
  fileName: string
  /** The stored CV with the backup time, when it was stored (`marked: 'saved'`). */
  cv: CV
  /**
   * `saved`: the backup time is stored, so the backup reminder goes away.
   * `changed` or `missing`: another tab changed or deleted the CV after it
   * was read; nothing is stored and the reminder stays. `failed`: the
   * storage failed; the file is still given, and the reminder stays.
   */
  marked: ConditionalSaveResult | 'failed'
}

/**
 * Exports one CV as a Backup file, then stores the backup time with a
 * compare-and-save on `updatedAt`, so it never overwrites a newer change.
 * The backup time does not change `updatedAt`. Rejects only when the file
 * cannot be given.
 */
export async function exportBackup({ cv, now, localDate, save, writer }: ExportBackupOptions): Promise<ExportBackupResult> {
  const file = createBackupFile(cv, now, localDate)
  save(file.text, file.fileName)
  const marked = await writer.saveIfUnchanged(file.cv, cv.updatedAt).catch(() => 'failed' as const)
  return { fileName: file.fileName, cv: file.cv, marked }
}
