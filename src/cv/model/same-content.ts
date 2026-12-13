import type { CV } from '~/cv/model/cv'

function content(cv: CV): string {
  const { updatedAt: _updatedAt, lastBackupAt: _lastBackupAt, ...rest } = cv
  return JSON.stringify(rest)
}

/**
 * True when two versions of a CV have the same content: everything except
 * `updatedAt` and `lastBackupAt`. For example: is the stored CV the one on
 * the screen, or did a save of an earlier page already store these changes.
 */
export function hasSameContent(a: CV, b: CV): boolean {
  return a === b || content(a) === content(b)
}
