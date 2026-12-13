import type { ComponentType } from 'react'
import type { CV } from '~/cv'
import type { CVCreator } from '~/storage'

/**
 * Stores the new CV with the insert-only `create` and returns the stored CV.
 * The choice owns its id rule (for example the copy of an import whose id is
 * taken), so the rule is applied in the same step as the insert.
 */
export type StoreNewCV = (repository: CVCreator) => Promise<CV>

/** What each choice of the start screen gets. */
export type StartChoiceProps = {
  /** Runs the store step, tells the other tabs, and opens the stored CV in the editor. */
  create: (store: StoreNewCV) => Promise<void>
  /** True while a CV is being stored. */
  disabled: boolean
}

/** One way to start a new CV (blank, example, a Backup file). */
export type StartChoice = ComponentType<StartChoiceProps>
