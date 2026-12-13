import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { PageView, useAnalytics } from '~/app/analytics'
import { startChoiceExtensions } from '~/composition'
import { StartScreen, type LinkProps } from '~/cv-list'
import { instanceSettings } from '~/utils/instance'
import { generateSEO, seoPresets } from '~/utils/seo'

/** The start screen of a new CV. */
export const Route = createFileRoute('/cvs/new')({
  head: () => ({ meta: generateSEO(instanceSettings, { ...seoPresets.newCV, url: '/cvs/new' }) }),
  component: NewCVPage,
})

function CVListLink(props: LinkProps) {
  return <Link to="/cvs" {...props} />
}

function NewCVPage() {
  const navigate = useNavigate()
  const analytics = useAnalytics()
  const open = useCallback(
    (cvId: string) => {
      analytics.event('cv-created')
      void navigate({ to: '/editor/$cvId', params: { cvId } })
    },
    [navigate, analytics],
  )
  return (
    <>
      <PageView page="new-cv" />
      <StartScreen onCreated={open} CVListLink={CVListLink} moreChoices={startChoiceExtensions} />
    </>
  )
}
