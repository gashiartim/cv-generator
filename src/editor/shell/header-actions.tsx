import { createContext, useContext, type ComponentType, type ReactNode } from 'react'
import type { CV } from '~/cv'
import { useCVSelector, useFlushSave } from '~/editor/state/editor-store-context'

/**
 * The extension point of the editor header. A feature (for example the
 * Backup file export) writes a component with these props; the composition
 * place of the app gives the list to `HeaderActionsProvider` (the editor
 * route). The editor does not know the features. Its own main action
 * (Download PDF) is always last.
 */
export type HeaderActionProps = {
  /** The CV on the screen (it may have unsaved changes). */
  cv: CV
  /** Saves the changes now; resolves when the save is done (rejects when it fails). */
  flush: () => Promise<void>
}

export type HeaderAction = ComponentType<HeaderActionProps>

const HeaderActionsContext = createContext<readonly HeaderAction[]>([])

/** Gives the header actions of features to the editor, from left to right. With no provider, there are none. */
export function HeaderActionsProvider({ actions, children }: { actions: readonly HeaderAction[]; children: ReactNode }) {
  return <HeaderActionsContext.Provider value={actions}>{children}</HeaderActionsContext.Provider>
}

/** The header actions of features, each with the CV on the screen and the save. */
export function FeatureHeaderActions() {
  const actions = useContext(HeaderActionsContext)
  return (
    <>
      {actions.map((Action, index) => (
        <HeaderActionHost key={index} Action={Action} />
      ))}
    </>
  )
}

/** One action, bound to the editor store. Only this part renders again when the CV changes. */
function HeaderActionHost({ Action }: { Action: HeaderAction }) {
  const cv = useCVSelector((current) => current)
  const flush = useFlushSave()
  return <Action cv={cv} flush={flush} />
}
