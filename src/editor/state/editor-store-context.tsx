import { useSelector } from '@tanstack/react-store'
import { createContext, useContext, type ReactNode } from 'react'
import type { CV } from '~/cv'
import type { CVChange, EditorState, EditorStore, EditResult, SaveStatus } from '~/editor/state/editor-store'

const EditorStoreContext = createContext<EditorStore | null>(null)

export function EditorStoreProvider({ store, children }: { store: EditorStore; children: ReactNode }) {
  return <EditorStoreContext.Provider value={store}>{children}</EditorStoreContext.Provider>
}

function useEditorStore(): EditorStore {
  const store = useContext(EditorStoreContext)
  if (!store) throw new Error('useEditorStore needs an EditorStoreProvider')
  return store
}

/** A part of the editor state. The component renders again only when that part changes. */
export function useEditorSelector<T>(selector: (state: EditorState) => T): T {
  return useSelector(useEditorStore().state, selector)
}

/** A part of the current CV. */
export function useCVSelector<T>(selector: (cv: CV) => T): T {
  return useEditorSelector((state) => selector(state.cv))
}

/** The one way for components to change the CV. */
export function useEditCV(): (change: CVChange) => EditResult {
  return useEditorStore().edit
}

export function useSaveStatus(): SaveStatus {
  return useEditorSelector((state) => state.saveStatus)
}

/** Saves now. For a "Try again" action after a failed save. */
export function useFlushSave(): () => Promise<void> {
  return useEditorStore().flush
}

/** After a conflict with another tab: keep this version or load the saved one. */
export function useResolveConflict(): EditorStore['resolveConflict'] {
  return useEditorStore().resolveConflict
}
