import type { ComponentType } from 'react'
import { BackupReminder, ExportBackupAction, ImportBackupAction } from '~/backup'
import type { CV } from '~/cv'

/**
 * The extension points of the CV list. A feature adds a control by writing a
 * component and appending it to one list here; the screen and the card stay
 * unchanged.
 */

/** What a card extension gets: the saved CV of the card. */
export type CVCardExtensionProps = { cv: CV }

/** Icon buttons in the action row of each card, before Delete. */
export const cvCardActions: readonly ComponentType<CVCardExtensionProps>[] = [ExportBackupAction]

/** Short notices at the bottom of each card. */
export const cvCardNotices: readonly ComponentType<CVCardExtensionProps>[] = [BackupReminder]

/** Actions for the whole list, in the header next to "New CV". They show also when the list is empty. */
export const cvListPageActions: readonly ComponentType[] = [ImportBackupAction]
