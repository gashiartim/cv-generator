import { useState } from 'react'
import type { CV } from '~/cv'
import { cvFileName, type CVRenderer, type PdfBytes } from '~/render'

/** Gives the PDF to the user, for example as a browser download (`downloadPdf`). */
export type SavePdf = (bytes: PdfBytes, fileName: string) => void

type DownloadPdfButtonProps = {
  cv: CV
  renderer: CVRenderer
  save: SavePdf
  className?: string
}

/**
 * Downloads the PDF of the CV. The same renderer as the Preview makes it, so
 * the file is the same. A failure shows a message and the button works again.
 */
export function DownloadPdfButton({ cv, renderer, save, className }: DownloadPdfButtonProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function download() {
    setBusy(true)
    setError(null)
    try {
      save(await renderer.render(cv), cvFileName(cv))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={download} disabled={busy} className={className}>
        {busy ? 'Preparing PDF…' : 'Download PDF'}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          The PDF could not be made: {error}
        </p>
      ) : null}
    </div>
  )
}
