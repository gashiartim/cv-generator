import { CURRENT_SCHEMA_VERSION, type CV } from '~/cv/model/cv'
import { detectVersion } from '~/cv/migrations/detect-version'
import type { Migration, MigrationContext } from '~/cv/migrations/migration'
import { migrations as defaultMigrations } from '~/cv/migrations/migrations'
import { readCV } from '~/cv/read/read-cv'

export type MigrationFailure =
  /** The data is not a CV in any known form. */
  | 'unreadable'
  /** The version is not a known version (for example 0 or 1.5). */
  | 'unknown-version'
  /** The data comes from a newer version of the app. */
  | 'newer-version'

export type MigrationResult =
  | { ok: true; cv: CV; fromVersion: number }
  | { ok: false; reason: MigrationFailure }

/**
 * Reads saved data of any known version and returns a CV of the current
 * version: the old `localStorage` CV, a stored CV, or an imported backup file.
 * Never throws.
 */
export function migrateCV(
  raw: unknown,
  context: MigrationContext,
  migrations: readonly Migration[] = defaultMigrations,
): MigrationResult {
  try {
    const detected = detectVersion(raw)
    if (!detected) return { ok: false, reason: 'unreadable' }
    const fromVersion = detected.version
    if (!Number.isInteger(fromVersion) || fromVersion < 1) return { ok: false, reason: 'unknown-version' }
    if (fromVersion > CURRENT_SCHEMA_VERSION) return { ok: false, reason: 'newer-version' }

    let version = fromVersion
    let data = detected.data
    while (version < CURRENT_SCHEMA_VERSION) {
      const step = migrations.find((migration) => migration.from === version)
      if (!step || step.to !== version + 1) return { ok: false, reason: 'unknown-version' }
      data = step.migrate(data, context)
      version = step.to
    }

    const cv = readCV(data, context)
    return cv ? { ok: true, cv, fromVersion } : { ok: false, reason: 'unreadable' }
  } catch {
    return { ok: false, reason: 'unreadable' }
  }
}
