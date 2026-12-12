import { markBackedUp, type CV } from '~/cv'

/**
 * The Backup file format (glossary: Backup file): a JSON file that holds one
 * full CV, with its `schemaVersion`. The same migration chain that reads
 * stored CVs reads it again (`read-backup-file.ts`). No React, no browser.
 */

/** The file type that the import accepts and the export writes. */
export const BACKUP_FILE_EXTENSION = '.json'
export const BACKUP_FILE_TYPE = 'application/json'

export type BackupFile = {
  fileName: string
  text: string
  /** The CV as it is in the file: `lastBackupAt` is the export time. Store it to clear the backup reminder. */
  cv: CV
}

const FALLBACK_BASE = 'CV'

/**
 * The file name from the CV name and the export date (`date`, "YYYY-MM-DD":
 * the user's local date, so an export just after midnight has the new day):
 * "Frontend – Acme" on 2026-04-01 gives "Frontend-–-Acme-backup-2026-04-01.json".
 * Characters that file systems do not accept are removed.
 */
export function backupFileName(cv: Pick<CV, 'name'>, date: string): string {
  const base =
    cv.name
      .normalize('NFC')
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
      .trim()
      .split(/\s+/)
      .filter((part) => part !== '')
      .join('-') || FALLBACK_BASE
  return `${base}-backup-${date}${BACKUP_FILE_EXTENSION}`
}

/**
 * Makes the Backup file of a CV at the time `now`; `localDate` is the user's
 * date of that time (for the file name). Pure: the caller saves the file and the CV.
 */
export function createBackupFile(cv: CV, now: string, localDate: string): BackupFile {
  const backedUp = markBackedUp(cv, now)
  return { fileName: backupFileName(cv, localDate), text: `${JSON.stringify(backedUp, null, 2)}\n`, cv: backedUp }
}
