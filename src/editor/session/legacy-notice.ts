import type { LegacyCVMoveResult } from '~/storage'

export type LegacyNotice = {
  tone: 'info' | 'warning'
  text: string
}

const NOTICES: Record<LegacyCVMoveResult['status'], LegacyNotice | null> = {
  moved: {
    tone: 'info',
    text: 'Your CV from the earlier version of CraftCV is here. It is saved in this browser.',
  },
  unreadable: {
    tone: 'warning',
    text: 'Your CV from the earlier version of CraftCV could not be read. It stays in this browser, unchanged.',
  },
  'storage-failed': {
    tone: 'warning',
    text: 'Your CV from the earlier version of CraftCV could not be moved. It stays in this browser, and CraftCV tries again the next time you open it.',
  },
  'already-moved': null,
  'no-legacy-data': null,
}

/**
 * The message that tells the user what happened to the CV of the old
 * version of the app. Null when there is nothing to tell.
 */
export function legacyNotice(result: LegacyCVMoveResult): LegacyNotice | null {
  return NOTICES[result.status]
}
