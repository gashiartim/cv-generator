import { isRecord } from '~/cv/read/guards'

export type VersionedData = { version: number; data: unknown }

const LEGACY_STATE_KEYS = ['personal', 'summary', 'experience', 'education', 'skills']

/**
 * Finds the schema version of saved data:
 * - a CV or a backup file has `schemaVersion`;
 * - the old `localStorage` data is `{ version, state }`;
 * - very old `localStorage` data is the bare state, read as version 1.
 * Returns null when the data has no known form.
 */
export function detectVersion(raw: unknown): VersionedData | null {
  if (!isRecord(raw)) return null
  if (typeof raw.schemaVersion === 'number') return { version: raw.schemaVersion, data: raw }
  if (typeof raw.version === 'number' && 'state' in raw) return { version: raw.version, data: raw.state }
  if (LEGACY_STATE_KEYS.some((key) => key in raw)) return { version: 1, data: raw }
  return null
}
