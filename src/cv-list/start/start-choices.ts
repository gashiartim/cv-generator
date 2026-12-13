import { BlankCVChoice } from '~/cv-list/start/BlankCVChoice'
import { ExampleCVChoice } from '~/cv-list/start/ExampleCVChoice'
import type { StartChoice } from '~/cv-list/start/start-choice'

/**
 * The built-in choices of the start screen, in order. To add a built-in one,
 * write a component with `StartChoiceProps` and append it here. A feature
 * (for example Backup files) gives its choice to `StartScreen` instead
 * (`moreChoices`, from the composition place); it shows after these.
 */
export const startChoices: readonly StartChoice[] = [BlankCVChoice, ExampleCVChoice]
