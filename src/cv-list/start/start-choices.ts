import { BackupFileChoice } from '~/cv-list/start/BackupFileChoice'
import { BlankCVChoice } from '~/cv-list/start/BlankCVChoice'
import { ExampleCVChoice } from '~/cv-list/start/ExampleCVChoice'
import type { StartChoice } from '~/cv-list/start/start-choice'

/**
 * The choices of the start screen, in order. To add one, write a component
 * with `StartChoiceProps` and append it here.
 */
export const startChoices: readonly StartChoice[] = [BlankCVChoice, ExampleCVChoice, BackupFileChoice]
