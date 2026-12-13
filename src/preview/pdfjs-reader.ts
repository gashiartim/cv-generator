/**
 * The PdfReader made with pdf.js. It imports pdf.js, so load it only with a
 * dynamic `import()`. The worker file is bundled by Vite and served by the
 * app itself (ADR 0001: no CDN).
 */
import { getDocument, GlobalWorkerOptions, PDFWorker, type PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { PdfPages, PdfReader } from '~/preview/pdf-pages'

function pdfjsPages(document: PDFDocumentProxy, destroy: () => void): PdfPages {
  return {
    pageCount: document.numPages,
    async rasterizePage(pageNumber, pixelWidth, signal) {
      signal.throwIfAborted()
      const page = await document.getPage(pageNumber)
      signal.throwIfAborted()
      const scale = pixelWidth / page.getViewport({ scale: 1 }).width
      const viewport = page.getViewport({ scale })
      const canvas = window.document.createElement('canvas')
      canvas.width = Math.round(viewport.width)
      canvas.height = Math.round(viewport.height)
      const task = page.render({ canvas, viewport })
      const cancel = () => task.cancel()
      signal.addEventListener('abort', cancel, { once: true })
      try {
        await task.promise
      } finally {
        signal.removeEventListener('abort', cancel)
      }
      return canvas
    },
    destroy,
  }
}

export function createPdfjsReader(): PdfReader {
  GlobalWorkerOptions.workerSrc = workerUrl
  // One worker for all documents: each preview update opens a new document.
  const worker = new PDFWorker()
  return {
    async open(bytes) {
      // pdf.js moves the buffer to its worker, so give it a copy.
      const task = getDocument({ data: bytes.slice(), worker })
      const document = await task.promise
      return pdfjsPages(document, () => void task.destroy())
    },
  }
}
