import { useEffect, useState } from 'react'
import type { PdfPages, PdfReader } from '~/preview/pdf-pages'
import type { PdfBytes } from '~/render'

export type OpenedPdf = {
  /** The last PDF that opened. It stays while the next one opens. */
  pages: PdfPages | null
  error: Error | null
}

/** Opens each new PDF for drawing, and frees the previous one when the new one is ready. */
export function usePdfPages(bytes: PdfBytes | null, reader: PdfReader): OpenedPdf {
  const [pages, setPages] = useState<PdfPages | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!bytes) return
    let current = true
    reader.open(bytes).then(
      (opened) => {
        if (!current) return opened.destroy()
        setPages(opened)
        setError(null)
      },
      (reason: unknown) => {
        if (current) setError(reason instanceof Error ? reason : new Error(String(reason)))
      },
    )
    return () => {
      current = false
    }
  }, [bytes, reader])

  useEffect(() => () => pages?.destroy(), [pages])

  return { pages, error }
}
