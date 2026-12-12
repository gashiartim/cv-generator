import { useEffect, useState } from 'react'
import { createEditorStore, type EditorStore, type EditorStoreOptions } from '~/editor/state/editor-store'

/**
 * Makes the editor store for one loaded CV, for the life of the component.
 * It saves the last changes when the page is hidden (tab change, close,
 * phone app switch) and when the editor closes.
 */
export function useEditorSession(options: EditorStoreOptions): EditorStore {
  const [store] = useState(() => createEditorStore(options))

  useEffect(() => {
    const flush = () => void store.flush()
    const flushWhenHidden = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', flushWhenHidden)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', flushWhenHidden)
      flush()
      store.dispose()
    }
  }, [store])

  return store
}
