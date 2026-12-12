import type { CV, ReadContext } from '~/cv'
import type { CVCreator } from '~/storage'
import { readChosenFile, type ChosenFile, type ChosenFileFailure } from '~/backup/chosen-file'
import { storeImportedCV } from '~/backup/imported-cv'
import { readBackupFile, type BackupReadFailure } from '~/backup/read-backup-file'

/** Why one file was not imported. */
export type ImportFailure = ChosenFileFailure | BackupReadFailure | 'not-stored'

export type FileReadResult = { ok: true; cv: CV } | { ok: false; reason: ImportFailure }

/** The result of the import of one file. */
export type ImportOutcome =
  | { fileName: string; status: 'imported'; cv: CV }
  | { fileName: string; status: 'skipped'; reason: ImportFailure }

/** Reads the CV of one selected file. Nothing is stored. Never throws. */
export async function readBackupFromFile(file: ChosenFile, context: ReadContext): Promise<FileReadResult> {
  const read = await readChosenFile(file)
  return read.ok ? readBackupFile(read.text, context) : read
}

export type ImportBackupFilesOptions = {
  repository: CVCreator
  context: ReadContext
}

/**
 * Imports each file as a new CV, one after the other, and gives one outcome
 * per file in the same order. A file that fails changes nothing. Never throws.
 */
export async function importBackupFiles(
  files: readonly ChosenFile[],
  { repository, context }: ImportBackupFilesOptions,
): Promise<ImportOutcome[]> {
  const outcomes: ImportOutcome[] = []
  for (const file of files) {
    const read = await readBackupFromFile(file, context)
    if (!read.ok) {
      outcomes.push({ fileName: file.name, status: 'skipped', reason: read.reason })
      continue
    }
    try {
      const cv = await storeImportedCV(repository, read.cv, context)
      outcomes.push({ fileName: file.name, status: 'imported', cv })
    } catch {
      outcomes.push({ fileName: file.name, status: 'skipped', reason: 'not-stored' })
    }
  }
  return outcomes
}
