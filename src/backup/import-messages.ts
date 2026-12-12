import type { ImportFailure, ImportOutcome } from '~/backup/import-backup'

/** The text for a file that was not imported. Each one says what the user can do. */
const failureMessages: Record<ImportFailure, string> = {
  'wrong-type': 'is not a JSON file. A Backup file of CraftCV ends in .json.',
  'too-large': 'is too large to be a Backup file of CraftCV.',
  'cannot-read': 'could not be read. Select the file again.',
  'not-a-backup': 'is not a Backup file of CraftCV.',
  'newer-version': 'comes from a newer version of CraftCV. Reload this page to get the latest version, then import the file again.',
  damaged: 'is damaged or incomplete, so CraftCV cannot read it.',
  'not-stored': 'could not be saved in this browser. Try again.',
}

/** "notes.txt is not a JSON file. …" */
export function importFailureMessage(fileName: string, reason: ImportFailure): string {
  return `${fileName} ${failureMessages[reason]}`
}

const cvCount = (count: number) => (count === 1 ? '1 CV' : `${count} CVs`)
const fileCount = (count: number) => (count === 1 ? '1 file' : `${count} files`)

/** One sentence for the screen reader: "2 CVs imported. 1 file not imported." */
export function importSummaryText(outcomes: readonly ImportOutcome[]): string {
  const imported = outcomes.filter((outcome) => outcome.status === 'imported').length
  const skipped = outcomes.length - imported
  const parts = [
    ...(imported > 0 ? [`${cvCount(imported)} imported.`] : []),
    ...(skipped > 0 ? [`${fileCount(skipped)} not imported.`] : []),
  ]
  return parts.length > 0 ? parts.join(' ') : 'No file selected.'
}

/** The line of one outcome in the summary. */
export function importOutcomeMessage(outcome: ImportOutcome): string {
  return outcome.status === 'imported'
    ? `${outcome.fileName}: imported as “${outcome.cv.name}”.`
    : importFailureMessage(outcome.fileName, outcome.reason)
}

/** How the import went: `success` (every file imported), `partial` (some imported, some not), `failed` (none imported). */
export type ImportSummaryTone = 'success' | 'partial' | 'failed'

export function importSummaryTone(outcomes: readonly ImportOutcome[]): ImportSummaryTone {
  const imported = outcomes.filter((outcome) => outcome.status === 'imported').length
  if (imported === 0) return 'failed'
  return imported === outcomes.length ? 'success' : 'partial'
}
