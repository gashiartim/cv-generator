import { registerFonts, type FontFileResolver } from '~/render/fonts/register-fonts'
import { renderCV } from '~/render/render-cv'
import type { CVRenderer } from '~/render/renderer'
import type { TemplateLookup } from '~/render/template'

export type ReactPdfRendererOptions = {
  fontFile: FontFileResolver
  getTemplate: TemplateLookup
}

/** A CVRenderer made with react-pdf. It registers the fonts one time, when it is made. */
export function createReactPdfRenderer({ fontFile, getTemplate }: ReactPdfRendererOptions): CVRenderer {
  registerFonts(fontFile)
  return { render: (cv) => renderCV(cv, getTemplate) }
}
