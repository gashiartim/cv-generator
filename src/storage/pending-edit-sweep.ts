import type { CVRecordIds } from '~/storage/cv-repository'
import type { PendingEditEntries, PendingEditEntry } from '~/storage/pending-edit-store'

/**
 * A pending edit of a CV that does not exist stays this long after it was
 * written. No editor writes ahead for a CV that is gone (deleted), so such a
 * pending edit is from a page that ended, or from an older build. The one
 * live case is a "Keep my version" of a deleted CV: the editor can write
 * ahead while the insert of the CV is not committed yet (milliseconds). Ten
 * minutes covers that with a wide margin (a slow disk, a paused tab), and
 * still removes the deleted content at the next start after that.
 */
export const PENDING_EDIT_GRACE_MS = 10 * 60 * 1000

export type PendingEditSweepOptions = {
  pendingEdits: PendingEditEntries
  repository: CVRecordIds
  /** The current time (ISO 8601). */
  now: string
  graceMs?: number
}

function isRecent(writtenAt: string | null, now: number, graceMs: number): boolean {
  const written = writtenAt === null ? Number.NaN : Date.parse(writtenAt)
  // A time that cannot be read, or that is far in the future (the clock was changed), is not recent.
  return Number.isFinite(written) && Math.abs(now - written) <= graceMs
}

function isRecoverable(entry: PendingEditEntry, cvIds: ReadonlySet<string>, now: number, graceMs: number): boolean {
  if (entry.cvId === null) return false
  return cvIds.has(entry.cvId) || isRecent(entry.writtenAt, now, graceMs)
}

/**
 * Removes the pending edits that no editor can recover, so no content of a
 * deleted CV stays in the browser: keys that are not of the current format
 * (an earlier build wrote one key per CV), and pending edits of a CV that has
 * no stored record (also not an unreadable one), older than `graceMs`. It
 * reads the pending edits before the CV ids: a pending edit is written only
 * for a stored CV, so a CV that is stored in between is never missed. It does
 * not remove a pending edit that was written again after it was read (a live
 * session). Returns how many it removed.
 */
export async function sweepPendingEdits({
  pendingEdits,
  repository,
  now,
  graceMs = PENDING_EDIT_GRACE_MS,
}: PendingEditSweepOptions): Promise<number> {
  const entries = pendingEdits.entries()
  if (entries.length === 0) return 0
  const cvIds = new Set(await repository.recordIds())
  const nowMs = Date.parse(now)
  const stale = entries.filter((entry) => !isRecoverable(entry, cvIds, nowMs, graceMs))
  stale.forEach((entry) => pendingEdits.removeEntry(entry))
  return stale.length
}
