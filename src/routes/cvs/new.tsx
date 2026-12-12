import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { StartScreen, type LinkProps } from '~/cv-list'
import { generateSEO, seoPresets } from '~/utils/seo'

/** The start screen of a new CV. */
export const Route = createFileRoute('/cvs/new')({
  head: () => ({ meta: generateSEO({ ...seoPresets.newCV, url: '/cvs/new' }) }),
  component: NewCVPage,
})

function CVListLink(props: LinkProps) {
  return <Link to="/cvs" {...props} />
}

function NewCVPage() {
  const navigate = useNavigate()
  const open = useCallback(
    (cvId: string) => void navigate({ to: '/editor/$cvId', params: { cvId } }),
    [navigate],
  )
  return <StartScreen onCreated={open} CVListLink={CVListLink} />
}
