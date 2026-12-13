import { useEffect, useState } from 'react'
import type { CV } from '~/cv'
import type { CVRenderer, PdfBytes } from '~/render'

export type RenderedPdf = {
  /** The last PDF that rendered. It stays while a new render runs. */
  bytes: PdfBytes | null
  rendering: boolean
  error: Error | null
}

/** Renders the CV each time it changes. A result that is older than the current CV is dropped. */
export function useRenderedPdf(cv: CV, renderer: CVRenderer): RenderedPdf {
  const [bytes, setBytes] = useState<PdfBytes | null>(null)
  const [rendering, setRendering] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let current = true
    setRendering(true)
    renderer.render(cv).then(
      (result) => {
        if (!current) return
        setBytes(result)
        setError(null)
        setRendering(false)
      },
      (reason: unknown) => {
        if (!current) return
        setError(reason instanceof Error ? reason : new Error(String(reason)))
        setRendering(false)
      },
    )
    return () => {
      current = false
    }
  }, [cv, renderer])

  return { bytes, rendering, error }
}
