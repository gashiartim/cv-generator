import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import type { PdfBytes } from '~/render/renderer'

export type ReadPdf = {
  pageCount: number
  /** The text of each page, as a PDF text reader (and an ATS) extracts it. */
  pages: string[]
  /** The URL of each link annotation, in page order. */
  links: string[]
  title: string | undefined
}

/** Reads a PDF with pdf.js, a real PDF text reader. For tests in Node. */
export async function readPdf(bytes: PdfBytes): Promise<ReadPdf> {
  const task = getDocument({ data: bytes.slice() })
  const document = await task.promise
  try {
    const pages: string[] = []
    const links: string[] = []
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number)
      const content = await page.getTextContent()
      pages.push(
        content.items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : '')).join(''),
      )
      const annotations: Array<{ subtype?: string; url?: string }> = await page.getAnnotations()
      for (const annotation of annotations) {
        if (annotation.subtype === 'Link' && annotation.url) links.push(annotation.url)
      }
    }
    const metadata = await document.getMetadata()
    const info = metadata.info as { Title?: string } | undefined
    return { pageCount: document.numPages, pages, links, title: info?.Title }
  } finally {
    await task.destroy()
  }
}

/** All pages as one string with single spaces, for order checks. */
export function flatText(pdf: ReadPdf): string {
  return pdf.pages.join('\n').replace(/\s+/g, ' ').trim()
}
