import type { CV } from '~/cv'

function content(cv: CV): string {
  const { updatedAt: _updatedAt, lastBackupAt: _lastBackupAt, ...rest } = cv
  return JSON.stringify(rest)
}

/**
 * True when two versions of a CV have the same content: everything except
 * `updatedAt` and `lastBackupAt`. The editor uses it to check that the stored
 * CV is the one on the screen before it stores the backup time.
 */
export function hasSameContent(a: CV, b: CV): boolean {
  return a === b || content(a) === content(b)
}
