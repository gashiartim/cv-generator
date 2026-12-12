import type { PdfBytes } from '~/render'

/** Gives the PDF to the browser as a download with this file name. */
export function downloadPdf(bytes: PdfBytes, fileName: string): void {
  const url = URL.createObjectURL(new Blob([bytes.slice()], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Some browsers start the download after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
