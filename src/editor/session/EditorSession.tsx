import { useMemo } from 'react'
import {
  useChangeFeedServices,
  useClockServices,
  useIdServices,
  useLegacyMoveServices,
  usePageLifecycleServices,
  usePendingEditServices,
  useRepositoryServices,
  useRequestPersistentStorage,
  useSaveTrackerServices,
  useTimerServices,
} from '~/app/app-services'
import type { CV } from '~/cv'
import { RenderedDocumentProvider } from '~/editor/document/rendered-document'
import { legacyNotice } from '~/editor/session/legacy-notice'
import { EditorScreen } from '~/editor/shell/EditorScreen'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'
import { useEditorSession } from '~/editor/state/use-editor-session'

/** The editor for one loaded CV: its store (autosave to the repository), its rendered PDF and the screen. */
export function EditorSession({ cv }: { cv: CV }) {
  // The user has created or opened a CV: now ask the browser to keep the data.
  useRequestPersistentStorage()
  const { repository } = useRepositoryServices()
  const { legacyMove } = useLegacyMoveServices()
  const { clock } = useClockServices()
  const { timers } = useTimerServices()
  const { newId } = useIdServices()
  const { changes } = useChangeFeedServices()
  const { pageLifecycle } = usePageLifecycleServices()
  const { saveTracker } = useSaveTrackerServices()
  const { pendingEdits } = usePendingEditServices()
  const store = useEditorSession({ cv, repository, clock, timers, newId, changes }, { pageLifecycle, saveTracker, pendingEdits })
  const notice = useMemo(
    () => (legacyMove.status === 'moved' && legacyMove.cv.id !== cv.id ? null : legacyNotice(legacyMove)),
    [legacyMove, cv.id],
  )
  return (
    <EditorStoreProvider store={store}>
      <RenderedDocumentProvider>
        <EditorScreen notice={notice} />
      </RenderedDocumentProvider>
    </EditorStoreProvider>
  )
}
