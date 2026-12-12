import { createFileRoute, Outlet } from '@tanstack/react-router'
import { BrowserServicesBoundary } from '~/app/BrowserServicesBoundary'
import { generateSEO, seoPresets } from '~/utils/seo'

/** The editor routes. The browser services (storage, PDF, download) come from the app edge. */
export const Route = createFileRoute('/editor')({
  head: () => ({
    meta: [...generateSEO({ ...seoPresets.editor, url: '/editor' }), { name: 'robots', content: 'noindex' }],
  }),
  component: EditorLayout,
})

function EditorLayout() {
  return (
    <BrowserServicesBoundary>
      <Outlet />
    </BrowserServicesBoundary>
  )
}
