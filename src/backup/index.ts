/**
 * Backup files (glossary: Backup file): the export of one CV as a JSON file,
 * the import of such files as new CVs, and the backup reminder. The files
 * outside `ui/` are pure (no React, no browser). The browser download is in
 * the app edge (`src/app/browser-backup-file.ts`).
 */

// The file format and the pure logic
export { backupFileName, createBackupFile, type BackupFile } from '~/backup/backup-file'
export { readBackupFile, type BackupReadFailure, type BackupReadResult } from '~/backup/read-backup-file'
export { MAX_BACKUP_FILE_BYTES, readChosenFile, type ChosenFile } from '~/backup/chosen-file'
export { chooseImportedCV, importedCopy, importedCV, storeImportedCV } from '~/backup/imported-cv'
export {
  importBackupFiles,
  readBackupFromFile,
  type ImportFailure,
  type ImportOutcome,
} from '~/backup/import-backup'
export { importFailureMessage, importOutcomeMessage, importSummaryText, importSummaryTone, type ImportSummaryTone } from '~/backup/import-messages'
export { exportBackup, type SaveBackupFile } from '~/backup/export-backup'
export { needsBackup } from '~/backup/backup-reminder'
export { hasSameContent } from '~/backup/same-content'

// UI
export { useExportBackup } from '~/backup/ui/use-export-backup'
export { ExportBackupAction } from '~/backup/ui/ExportBackupAction'
export { BackupReminder } from '~/backup/ui/BackupReminder'
export { ImportBackupAction } from '~/backup/ui/ImportBackupAction'
export { ImportSummary } from '~/backup/ui/ImportSummary'
export { BackupFileInput } from '~/backup/ui/BackupFileInput'
