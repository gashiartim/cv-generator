import type { CV } from '~/cv'

/**
 * True when the CV has changes after its last Backup file export (spec #1,
 * story 75). A CV that was never exported needs a backup once it has a change
 * after it was made; a new, unchanged CV has nothing to lose yet.
 * Timestamps are ISO 8601 in UTC, so text order is time order.
 */
export function needsBackup(cv: Pick<CV, 'createdAt' | 'updatedAt' | 'lastBackupAt'>): boolean {
  if (cv.lastBackupAt === null) return cv.updatedAt > cv.createdAt
  return cv.updatedAt > cv.lastBackupAt
}
