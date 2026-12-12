import { join } from 'node:path'
import { createReactPdfRenderer } from '~/render/react-pdf-renderer'
import type { CVRenderer } from '~/render/renderer'
import type { TemplateLookup } from '~/render/template'
import { getTemplate } from '~/render/templates/registry'

const FONTS_DIR = join(import.meta.dirname, '../../../public/fonts')

/** A renderer for tests in Node: the same fonts as the app, read from `public/fonts`. */
export function createNodeRenderer(lookup: TemplateLookup = getTemplate): CVRenderer {
  return createReactPdfRenderer({ fontFile: (file) => join(FONTS_DIR, file), getTemplate: lookup })
}
