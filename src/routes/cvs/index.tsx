import { createFileRoute, Link } from '@tanstack/react-router'
import { PageView } from '~/app/analytics'
import { cvListExtensions } from '~/composition'
import { CVListScreen, type CVLinkProps, type LinkProps } from '~/cv-list'
import { instanceSettings } from '~/utils/instance'
import { generateSEO, seoPresets } from '~/utils/seo'

/** The CV list. */
export const Route = createFileRoute('/cvs/')({
  head: () => ({ meta: generateSEO(instanceSettings, { ...seoPresets.cvList, url: '/cvs' }) }),
  component: CVListPage,
})

function CVLink({ cvId, ...props }: CVLinkProps) {
  return <Link to="/editor/$cvId" params={{ cvId }} {...props} />
}

function NewCVLink(props: LinkProps) {
  return <Link to="/cvs/new" {...props} />
}

function CVListPage() {
  return (
    <>
      <PageView page="cv-list" />
      <CVListScreen CVLink={CVLink} NewCVLink={NewCVLink} extensions={cvListExtensions} />
    </>
  )
}
