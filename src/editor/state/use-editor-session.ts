import { useEffect, useState } from 'react'
import { createEditorStore, hasUnsavedProblem, type EditorStore, type EditorStoreOptions } from '~/editor/state/editor-store'
import { createPendingEditJournal } from '~/editor/state/pending-edit-journal'
import type { PageLifecycle, SaveTracker } from '~/session-ports'
import type { PendingEditStore } from '~/storage'

type SessionLifecycle = {
  pageLifecycle: PageLifecycle
  saveTracker: SaveTracker
  pendingEdits: PendingEditStore
}

/**
 * Makes the editor store for one loaded CV, for the life of the component.
 * The effect connects the store (change feed, edits) and ends it on cleanup,
 * so React StrictMode (mount, cleanup, mount) connects it again. It saves
 * the last changes when the page is hidden and when the editor closes (the
 * save tracker lets the next editor of this CV wait for that save), and the
 * page warns before it closes while changes cannot be saved.
 *
 * The browser can end the page before the async save of `pagehide` is
 * committed. So the hide handler first writes the unsaved changes ahead to
 * `pendingEdits` (synchronous), and the next editor of this CV recovers them
 * (`recoverEdit`: as unsaved changes, or as a conflict when the stored CV is
 * newer). They are removed when the session has no unsaved changes.
 */
export function useEditorSession(
  options: EditorStoreOptions,
  { pageLifecycle, saveTracker, pendingEdits }: SessionLifecycle,
): EditorStore {
  const cvId = options.cv.id
  const [{ store, journal }] = useState(() => {
    const journal = createPendingEditJournal({ pendingEdits, cvId, writer: options.newId() })
    return { journal, store: createEditorStore({ ...options, recovered: journal.recover(options.cv) }) }
  })

  useEffect(() => {
    const disconnect = store.connect()
    const stopHide = pageLifecycle.onHide(() => {
      const unsaved = store.unsavedEdit()
      if (unsaved) journal.keep(unsaved)
      void store.flush()
    })
    const stopBlock = pageLifecycle.blockClose(() => hasUnsavedProblem(store.state.get().saveStatus))
    const releaseWhenStored = () => {
      if (!store.unsavedEdit()) journal.release()
    }
    const stored = store.state.subscribe(releaseWhenStored)
    return () => {
      stopHide()
      stopBlock()
      stored.unsubscribe()
      saveTracker.track(cvId, store.flush().then(releaseWhenStored))
      disconnect()
    }
  }, [store, journal, cvId, pageLifecycle, saveTracker])

  return store
}
