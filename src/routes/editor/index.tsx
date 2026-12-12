import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { StartCV } from '~/editor/session/StartCV'

/** `/editor` with no CV id: opens the CV to continue with (or a new one) at its own URL. */
export const Route = createFileRoute('/editor/')({
  component: EditorStart,
})

function EditorStart() {
  const navigate = useNavigate()
  const open = useCallback(
    (cvId: string) => void navigate({ to: '/editor/$cvId', params: { cvId }, replace: true }),
    [navigate],
  )
  return <StartCV onChosen={open} />
}
