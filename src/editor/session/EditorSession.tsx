import { useMemo } from 'react'
import type { CV } from '~/cv'
import { useSessionServices } from '~/editor/services/editor-services'
import { legacyNotice } from '~/editor/session/legacy-notice'
import { EditorScreen } from '~/editor/shell/EditorScreen'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'
import { useEditorSession } from '~/editor/state/use-editor-session'

/** The editor for one loaded CV: its store (autosave to the repository) and the screen. */
export function EditorSession({ cv }: { cv: CV }) {
  const { repository, clock, newId, legacyMove } = useSessionServices()
  const store = useEditorSession({ cv, repository, clock, newId })
  const notice = useMemo(
    () => (legacyMove.status === 'moved' && legacyMove.cv.id !== cv.id ? null : legacyNotice(legacyMove)),
    [legacyMove, cv.id],
  )
  return (
    <EditorStoreProvider store={store}>
      <EditorScreen notice={notice} />
    </EditorStoreProvider>
  )
}
