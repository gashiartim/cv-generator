import { useEffect, useState } from 'react'
import { createEditorStore, type EditorStore, type EditorStoreOptions } from '~/editor/state/editor-store'
import type { PageLifecycle, SaveTracker } from '~/editor/state/ports'

type SessionLifecycle = {
  pageLifecycle: PageLifecycle
  saveTracker: SaveTracker
}

/**
 * Makes the editor store for one loaded CV, for the life of the component.
 * It saves the last changes when the page is hidden and when the editor
 * closes; the save tracker lets the next editor of this CV wait for that save.
 */
export function useEditorSession(options: EditorStoreOptions, { pageLifecycle, saveTracker }: SessionLifecycle): EditorStore {
  const [store] = useState(() => createEditorStore(options))
  const cvId = options.cv.id

  useEffect(() => {
    const stopHide = pageLifecycle.onHide(() => void store.flush())
    return () => {
      stopHide()
      saveTracker.track(cvId, store.flush())
      store.dispose()
    }
  }, [store, cvId, pageLifecycle, saveTracker])

  return store
}
