import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { StartCV, type EditorStartChoice } from '~/editor'

/**
 * `/editor` with no CV id (also the old wizard URLs): the CV moved from the
 * old version, else the CV list, else the start screen.
 */
export const Route = createFileRoute('/editor/')({
  component: EditorStart,
})

function EditorStart() {
  const navigate = useNavigate()
  const go = useCallback(
    (choice: EditorStartChoice) => {
      if (choice.kind === 'open') void navigate({ to: '/editor/$cvId', params: { cvId: choice.cvId }, replace: true })
      else void navigate({ to: choice.kind === 'cv-list' ? '/cvs' : '/cvs/new', replace: true })
    },
    [navigate],
  )
  return <StartCV onChosen={go} />
}
