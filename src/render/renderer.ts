import type { CV } from '~/cv'

/** The bytes of one PDF file. */
export type PdfBytes = Uint8Array

/**
 * Turns a CV into its PDF. The Preview and the download depend on this
 * interface only, not on the PDF library.
 */
export interface CVRenderer {
  render(cv: CV): Promise<PdfBytes>
}
