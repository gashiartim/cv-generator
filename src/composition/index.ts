import { BackupFileChoice, BackupReminder, EditorBackupButton, ExportBackupAction, ImportBackupAction } from '~/backup'
import type { CVListExtensions, StartChoice } from '~/cv-list'
import type { HeaderAction } from '~/editor'

/**
 * The one place that puts the feature modules into the extension points of
 * the screens. The screens (`~/cv-list`, `~/editor`) define the extension
 * types and know no feature; a feature module (`~/backup`) knows no screen.
 * Routes give these lists to the screens. To add a feature control, append
 * its component here.
 */

/** The controls of the CV list. */
export const cvListExtensions: CVListExtensions = {
  cardActions: [ExportBackupAction],
  cardNotices: [BackupReminder],
  pageActions: [ImportBackupAction],
}

/** The start screen choices of features, after the built-in ones (Blank CV, Example CV). */
export const startChoiceExtensions: readonly StartChoice[] = [BackupFileChoice]

/** The editor header actions of features, before the built-in Download PDF. */
export const editorHeaderActions: readonly HeaderAction[] = [EditorBackupButton]
