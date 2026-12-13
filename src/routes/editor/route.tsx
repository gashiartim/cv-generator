import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { BrowserServicesBoundary } from '~/app/BrowserServicesBoundary'
import { editorHeaderActions } from '~/composition'
import { BackLinkProvider, HeaderActionsProvider, SiteLinkProvider } from '~/editor'
import { focusRing } from '~/ui/styles'
import { instanceSettings } from '~/utils/instance'
import { generateSEO, seoPresets } from '~/utils/seo'

/**
 * The editor routes. The browser services (storage, PDF, download) come from
 * the app edge. The Editor has its own compact bar, so the site header is off.
 */
export const Route = createFileRoute('/editor')({
  staticData: { siteHeader: false },
  head: () => ({
    meta: [...generateSEO(instanceSettings, { ...seoPresets.editor, url: '/editor' }), { name: 'robots', content: 'noindex' }],
  }),
  component: EditorLayout,
})

const backToCVList = (
  <Link
    to="/cvs"
    className={`inline-flex min-h-9 items-center gap-1 rounded-md px-1.5 text-sm font-medium text-ink-soft hover:text-ink hover:underline hover:underline-offset-2 ${focusRing}`}
  >
    <ArrowLeft aria-hidden className="size-4" />
    Your CVs
  </Link>
)

const productName = (
  <Link
    to="/"
    className={`inline-flex min-h-9 items-center rounded-md px-1.5 font-display text-xl leading-none font-bold tracking-[-0.03em] text-ink ${focusRing}`}
  >
    CraftCV
  </Link>
)

function EditorLayout() {
  return (
    <BrowserServicesBoundary>
      <SiteLinkProvider link={productName}>
        <BackLinkProvider link={backToCVList}>
          <HeaderActionsProvider actions={editorHeaderActions}>
            <Outlet />
          </HeaderActionsProvider>
        </BackLinkProvider>
      </SiteLinkProvider>
    </BrowserServicesBoundary>
  )
}
