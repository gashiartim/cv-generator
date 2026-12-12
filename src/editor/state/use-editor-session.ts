import { useEffect, useState } from 'react'
import { createEditorStore, hasUnsavedProblem, type EditorStore, type EditorStoreOptions } from '~/editor/state/editor-store'
import type { PageLifecycle, SaveTracker } from '~/session-ports'

type SessionLifecycle = {
  pageLifecycle: PageLifecycle
  saveTracker: SaveTracker
}

/**
 * Makes the editor store for one loaded CV, for the life of the component.
 * The effect connects the store (change feed, edits) and ends it on cleanup,
 * so React StrictMode (mount, cleanup, mount) connects it again. It saves
 * the last changes when the page is hidden and when the editor closes (the
 * save tracker lets the next editor of this CV wait for that save), and the
 * page warns before it closes while changes cannot be saved.
 */
export function useEditorSession(options: EditorStoreOptions, { pageLifecycle, saveTracker }: SessionLifecycle): EditorStore {
  const [store] = useState(() => createEditorStore(options))
  const cvId = options.cv.id

  useEffect(() => {
    const disconnect = store.connect()
    const stopHide = pageLifecycle.onHide(() => void store.flush())
    const stopBlock = pageLifecycle.blockClose(() => hasUnsavedProblem(store.state.get().saveStatus))
    return () => {
      stopHide()
      stopBlock()
      saveTracker.track(cvId, store.flush())
      disconnect()
    }
  }, [store, cvId, pageLifecycle, saveTracker])

  return store
}
