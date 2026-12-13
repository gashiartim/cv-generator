import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { BrowserServicesBoundary } from '~/app/BrowserServicesBoundary'
import { editorHeaderActions } from '~/composition'
import { BackLinkProvider, HeaderActionsProvider } from '~/editor'
import { focusRing } from '~/ui/styles'
import { instanceSettings } from '~/utils/instance'
import { generateSEO, seoPresets } from '~/utils/seo'

/** The editor routes. The browser services (storage, PDF, download) come from the app edge. */
export const Route = createFileRoute('/editor')({
  head: () => ({
    meta: [...generateSEO(instanceSettings, { ...seoPresets.editor, url: '/editor' }), { name: 'robots', content: 'noindex' }],
  }),
  component: EditorLayout,
})

const backToCVList = (
  <Link
    to="/cvs"
    className={`-ml-1 inline-flex min-h-6 items-center gap-1 rounded-md px-1 text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline hover:underline-offset-2 dark:text-slate-300 dark:hover:text-white ${focusRing}`}
  >
    <ArrowLeft aria-hidden className="size-4" />
    Your CVs
  </Link>
)

function EditorLayout() {
  return (
    <BrowserServicesBoundary>
      <BackLinkProvider link={backToCVList}>
        <HeaderActionsProvider actions={editorHeaderActions}>
          <Outlet />
        </HeaderActionsProvider>
      </BackLinkProvider>
    </BrowserServicesBoundary>
  )
}
