import { createLazyReader, createLazyRenderer } from '~/preview/lazy'

/**
 * The browser implementations of the render and reader interfaces, wired at
 * the edge. Both PDF libraries load with a dynamic `import()` on first use, so
 * they stay out of the SSR and initial bundles.
 */
/**
 * The language of the PDF: the language of the app and of the fixed words of
 * the templates ("Present", the default section titles). A CV language field
 * can replace it later.
 */
const PDF_LANGUAGE = 'en'

export const browserRenderer = createLazyRenderer(() =>
  import('~/render/browser').then((module) => module.createBrowserRenderer({ language: PDF_LANGUAGE })),
)

export const browserPdfReader = createLazyReader(() =>
  import('~/preview/pdfjs-reader').then((module) => module.createPdfjsReader()),
)
