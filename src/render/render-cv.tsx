import { Document, pdf } from '@react-pdf/renderer'
import type { CV } from '~/cv'
import type { PdfBytes } from '~/render/renderer'
import type { TemplateLookup } from '~/render/template'
import { resolveTheme } from '~/render/theme/resolve-theme'

const PRODUCER = 'CraftCV'

/**
 * Style for the whole document. No ligatures: a font such as Source Serif draws
 * "fi" as one glyph, and some text readers (and so some ATS) then lose a letter
 * ("Certifcations"). The Document style is inherited by all text, so every
 * template and font pair is covered with no rule for the template to remember.
 */
const DOCUMENT_STYLE = { fontFeatureSettings: { liga: false } }

/** The PDF title: "Jane Doe – CV", or "CV". */
function documentTitle(cv: CV): string {
  const name = cv.contactDetails.name.trim()
  return name ? `${name} – CV` : 'CV'
}

/** What the PDF says about itself, from the caller. */
export type DocumentOptions = {
  /** The language of the document (BCP 47, for example "en"), for screen readers that read the PDF. */
  language: string
}

/**
 * Renders a CV with its template into PDF bytes. It depends on the Template
 * interface only; `getTemplate` selects the template from the CV's template id.
 * The fonts must be registered first (see `registerFonts`). The PDF has a
 * title (shown in the viewer's title bar) and a language; react-pdf writes no
 * structure tags, so it is not a tagged PDF.
 */
export async function renderCV(cv: CV, getTemplate: TemplateLookup, { language }: DocumentOptions): Promise<PdfBytes> {
  const template = getTemplate(cv.templateId)
  const theme = resolveTheme({
    styleOptions: cv.styleOptions,
    paperSize: cv.paperSize,
    base: template.baseTokens,
    defaultFontPairId: template.defaultFontPairId,
  })
  const { Pages } = template
  const document = (
    <Document
      title={documentTitle(cv)}
      language={language}
      author={cv.contactDetails.name.trim() || undefined}
      subject={cv.contactDetails.professionalTitle.trim() || undefined}
      creator={PRODUCER}
      producer={PRODUCER}
      style={DOCUMENT_STYLE}
    >
      <Pages cv={cv} theme={theme} />
    </Document>
  )
  const blob = await pdf(document).toBlob()
  return new Uint8Array(await blob.arrayBuffer())
}
