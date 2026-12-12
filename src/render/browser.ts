/**
 * The browser entry of the render module. It imports react-pdf, so load it
 * only with a dynamic `import()`: it must stay out of the SSR and initial bundles.
 */
import { createReactPdfRenderer } from '~/render/react-pdf-renderer'
import type { CVRenderer } from '~/render/renderer'
import { getTemplate } from '~/render/templates/registry'

/** The app serves the font files from `public/fonts` (same origin, ADR 0001). */
const FONT_BASE_URL = '/fonts/'

export function createBrowserRenderer(): CVRenderer {
  return createReactPdfRenderer({ fontFile: (file) => `${FONT_BASE_URL}${file}`, getTemplate })
}
