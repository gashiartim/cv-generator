import { useState } from 'react'
import type { CV } from '~/cv'
import { downloadPdf } from '~/preview/download-pdf'
import { cvFileName, type CVRenderer } from '~/render'

type DownloadPdfButtonProps = {
  cv: CV
  renderer: CVRenderer
  className?: string
}

/** Downloads the PDF of the CV. The same renderer as the Preview makes it, so the file is the same. */
export function DownloadPdfButton({ cv, renderer, className }: DownloadPdfButtonProps) {
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    try {
      downloadPdf(await renderer.render(cv), cvFileName(cv))
    } finally {
      setBusy(false)
    }
  }

  return (
    <button type="button" onClick={download} disabled={busy} className={className}>
      {busy ? 'Preparing PDF…' : 'Download PDF'}
    </button>
  )
}
