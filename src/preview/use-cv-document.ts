import { useEffect } from 'react'
import type { CV } from '~/cv'
import type { PdfPages, PdfReader } from '~/preview/pdf-pages'
import { useDebouncedValue } from '~/preview/use-debounced-value'
import { usePdfPages } from '~/preview/use-pdf-pages'
import { useRenderedPdf } from '~/preview/use-rendered-pdf'
import type { CVRenderer } from '~/render'

/** ADR 0002: a short delay between the last change and the preview update. */
export const PREVIEW_DELAY_MS = 300

/** The rendered PDF of a CV, ready to draw. */
export type CVDocument = {
  /** The pages of the last PDF that opened. They stay while a newer PDF renders. */
  pages: PdfPages | null
  /** True while the shown pages are older than the CV. */
  updating: boolean
  error: Error | null
}

/**
 * Renders the CV a short time after the last change and opens the PDF. One
 * call per CV: the Preview and other readers of the page count share it.
 */
export function useCVDocument(cv: CV, renderer: CVRenderer, reader: PdfReader, delayMs = PREVIEW_DELAY_MS): CVDocument {
  const debouncedCV = useDebouncedValue(cv, delayMs)
  const rendered = useRenderedPdf(debouncedCV, renderer)
  const { pages, error: openError } = usePdfPages(rendered.bytes, reader)
  const error = rendered.error ?? openError
  // The Preview shows a plain message; the detail is for developers.
  useEffect(() => {
    if (error) console.error(error)
  }, [error])
  return {
    pages,
    updating: cv !== debouncedCV || rendered.rendering,
    error,
  }
}
