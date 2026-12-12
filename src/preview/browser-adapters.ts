import { createLazyReader, createLazyRenderer } from '~/preview/lazy'

/**
 * The browser implementations of the render and reader interfaces, wired at
 * the edge. Both PDF libraries load with a dynamic `import()` on first use, so
 * they stay out of the SSR and initial bundles.
 */
export const browserRenderer = createLazyRenderer(() =>
  import('~/render/browser').then((module) => module.createBrowserRenderer()),
)

export const browserPdfReader = createLazyReader(() =>
  import('~/preview/pdfjs-reader').then((module) => module.createPdfjsReader()),
)
