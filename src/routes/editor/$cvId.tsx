import { createFileRoute, Link } from '@tanstack/react-router'
import { OpenCV } from '~/editor/session/OpenCV'
import { StatusMessage } from '~/editor/ui/StatusMessage'
import { primaryButtonClass } from '~/editor/ui/styles'

/** The editor for one CV. Each CV has its own URL. */
export const Route = createFileRoute('/editor/$cvId')({
  component: EditorForCV,
})

function EditorForCV() {
  const { cvId } = Route.useParams()
  return (
    <OpenCV
      cvId={cvId}
      notFound={
        <StatusMessage title="This CV is not in this browser">
          <p>CraftCV keeps CVs only in the browser where you made them.</p>
          <Link to="/editor" className={`${primaryButtonClass} mt-4`}>
            Open my CV
          </Link>
        </StatusMessage>
      }
    />
  )
}
