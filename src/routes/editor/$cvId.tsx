import { createFileRoute, Link } from '@tanstack/react-router'
import { PageView } from '~/app/analytics'
import { OpenCV } from '~/editor/session/OpenCV'
import { StatusMessage } from '~/ui/StatusMessage'
import { primaryButtonClass } from '~/ui/styles'

/** The editor for one CV. Each CV has its own URL. */
export const Route = createFileRoute('/editor/$cvId')({
  component: EditorForCV,
})

function EditorForCV() {
  const { cvId } = Route.useParams()
  return (
    <>
      <PageView page="editor" />
      <OpenCV
        cvId={cvId}
        notFound={
          <StatusMessage title="This CV is not in this browser">
            <p>CraftCV keeps CVs only in the browser where you made them.</p>
            <Link to="/cvs" className={`${primaryButtonClass} mt-4`}>
              Go to your CVs
            </Link>
          </StatusMessage>
        }
      />
    </>
  )
}
