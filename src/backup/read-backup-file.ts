import { migrateCV, type CV, type MigrationFailure, type ReadContext } from '~/cv'

/** Why a file gives no CV. */
export type BackupReadFailure =
  /** Not JSON, or JSON that is not a CV with a `schemaVersion`. */
  | 'not-a-backup'
  /** The file comes from a newer version of CraftCV. */
  | 'newer-version'
  /** A Backup file, but its content cannot be read (an unknown version, or damaged data). */
  | 'damaged'

export type BackupReadResult = { ok: true; cv: CV } | { ok: false; reason: BackupReadFailure }

const failureReasons: Record<MigrationFailure, BackupReadFailure> = {
  unreadable: 'damaged',
  'unknown-version': 'damaged',
  'newer-version': 'newer-version',
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function hasSchemaVersion(value: unknown): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    typeof (value as { schemaVersion?: unknown }).schemaVersion === 'number'
  )
}

/**
 * Reads the text of a Backup file. Only data with a `schemaVersion` is a
 * Backup file; it goes through the migration chain (`migrateCV`), so a file
 * of an earlier version is accepted, unsafe links and photos are removed and
 * repeated ids are replaced. The CV keeps the id and timestamps of the file.
 * Never throws.
 */
export function readBackupFile(text: string, context: ReadContext): BackupReadResult {
  const raw = parseJson(text)
  if (!hasSchemaVersion(raw)) return { ok: false, reason: 'not-a-backup' }
  const result = migrateCV(raw, context)
  return result.ok ? { ok: true, cv: result.cv } : { ok: false, reason: failureReasons[result.reason] }
}
