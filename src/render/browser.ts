/**
 * The browser entry of the render module. It imports react-pdf, so load it
 * only with a dynamic `import()`: it must stay out of the SSR and initial bundles.
 */
import { fontFileUrl } from '~/render/fonts/font-files'
import { createReactPdfRenderer } from '~/render/react-pdf-renderer'
import type { CVRenderer } from '~/render/renderer'
import { getTemplate } from '~/render/templates/registry'

export function createBrowserRenderer(): CVRenderer {
  return createReactPdfRenderer({ fontFile: fontFileUrl, getTemplate })
}
