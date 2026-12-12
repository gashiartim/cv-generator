import { createFileRoute, Link } from '@tanstack/react-router'
import { CVListScreen, type CVLinkProps, type LinkProps } from '~/cv-list'
import { generateSEO, seoPresets } from '~/utils/seo'

/** The CV list. */
export const Route = createFileRoute('/cvs/')({
  head: () => ({ meta: generateSEO({ ...seoPresets.cvList, url: '/cvs' }) }),
  component: CVListPage,
})

function CVLink({ cvId, ...props }: CVLinkProps) {
  return <Link to="/editor/$cvId" params={{ cvId }} {...props} />
}

function NewCVLink(props: LinkProps) {
  return <Link to="/cvs/new" {...props} />
}

function CVListPage() {
  return <CVListScreen CVLink={CVLink} NewCVLink={NewCVLink} />
}
