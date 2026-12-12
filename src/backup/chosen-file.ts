import { BACKUP_FILE_EXTENSION, BACKUP_FILE_TYPE } from '~/backup/backup-file'

/**
 * A file that the user selected. A browser `File` has this shape, so the UI
 * passes it as it is; tests pass a plain object.
 */
export type ChosenFile = {
  readonly name: string
  readonly size: number
  /** The media type that the browser gives. Can be empty. */
  readonly type: string
  text(): Promise<string>
}

/** A Backup file with a large photo is about 1 MB. A larger file is not a Backup file. */
export const MAX_BACKUP_FILE_BYTES = 10 * 1024 * 1024

export type ChosenFileFailure = 'wrong-type' | 'too-large' | 'cannot-read'

export type ChosenFileResult = { ok: true; text: string } | { ok: false; reason: ChosenFileFailure }

/** True for a `.json` file. Some systems give no media type, so the name extension is enough. */
export function isBackupFileType(file: Pick<ChosenFile, 'name' | 'type'>): boolean {
  return file.type === BACKUP_FILE_TYPE || file.name.toLowerCase().endsWith(BACKUP_FILE_EXTENSION)
}

/** Checks the type and the size before it reads the text. Never throws. */
export async function readChosenFile(file: ChosenFile, maxBytes = MAX_BACKUP_FILE_BYTES): Promise<ChosenFileResult> {
  if (!isBackupFileType(file)) return { ok: false, reason: 'wrong-type' }
  if (file.size > maxBytes) return { ok: false, reason: 'too-large' }
  try {
    return { ok: true, text: await file.text() }
  } catch {
    return { ok: false, reason: 'cannot-read' }
  }
}
