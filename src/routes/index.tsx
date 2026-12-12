import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, type ReactNode } from 'react'
import { PageView } from '~/app/analytics'
import { BrowserServicesBoundary } from '~/app/BrowserServicesBoundary'
import { ReturningUserRedirect } from '~/cv-list'
import { LandingPage } from '~/landing'
import { templatePreviews } from '~/landing/template-previews.gen'
import {
  generateFAQSchema,
  generateSEO,
  generateSoftwareApplicationSchema,
  generateWebsiteSchema,
  seoPresets,
} from '~/utils/seo'

/** The landing page. The only route that is rendered ahead of time (vite.config.ts). */
export const Route = createFileRoute('/')({
  head: () => ({
    meta: generateSEO({ ...seoPresets.home, url: '/' }),
    scripts: [
      generateWebsiteSchema(),
      generateSoftwareApplicationSchema(templatePreviews.map(({ name }) => name)),
      generateFAQSchema(),
    ].map((schema) => ({ type: 'application/ld+json', children: jsonLd(schema) })),
    links: [
      { rel: 'canonical', href: 'https://craftcv.artimgashi.dev/' },
      {
        rel: 'preload',
        href: '/landing/fonts/source-serif-4-bold.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'preload',
        href: '/landing/fonts/source-serif-4-regular.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
    ],
  }),
  component: Home,
})

/** JSON for a script element: `<` is escaped, so the text cannot close the element. */
function jsonLd(value: object): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

function StartLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <Link to="/cvs/new" className={className}>
      {children}
    </Link>
  )
}

/**
 * A returning user (with saved CVs) lands on the CV list. A visitor with no
 * CVs stays on this page. It opens the storage only: it never asks for
 * persistent storage, so a first visit gets no permission prompt.
 */
function GoToCVListWhenReturning() {
  const navigate = useNavigate()
  const goToList = useCallback(() => void navigate({ to: '/cvs', replace: true }), [navigate])
  return (
    <BrowserServicesBoundary quiet>
      <ReturningUserRedirect onReturning={goToList} />
    </BrowserServicesBoundary>
  )
}

function Home() {
  return (
    <>
      <PageView page="landing" />
      <GoToCVListWhenReturning />
      <LandingPage StartLink={StartLink} />
    </>
  )
}
