import type { ComponentType } from 'react'
import type { CV } from '~/cv'

/** What each choice of the start screen gets. */
export type StartChoiceProps = {
  /** Stores the CV that the choice made and opens it in the editor. */
  create: (cv: CV) => Promise<void>
  /** True while a CV is being stored. */
  disabled: boolean
}

/** One way to start a new CV (blank, example, later a backup file). */
export type StartChoice = ComponentType<StartChoiceProps>
