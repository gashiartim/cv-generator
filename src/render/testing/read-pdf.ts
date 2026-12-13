import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import type { PdfBytes } from '~/render/renderer'

/** One piece of text as pdf.js extracts it, in reading order. */
export type TextPiece = {
  /** 1-based. */
  page: number
  text: string
  /** Distance from the bottom of the page, in points. */
  y: number
}

export type ReadPdf = {
  pageCount: number
  /** Every non-blank piece of text with its page and position. */
  pieces: TextPiece[]
  /** The text of each page, as a PDF text reader (and an ATS) extracts it. */
  pages: string[]
  /** The URL of each link annotation, in page order. */
  links: string[]
  title: string | undefined
  /** The document language (`/Lang` of the catalog). */
  language: string | undefined
}

/** Reads a PDF with pdf.js, a real PDF text reader. For tests in Node. */
export async function readPdf(bytes: PdfBytes): Promise<ReadPdf> {
  const task = getDocument({ data: bytes.slice() })
  const document = await task.promise
  try {
    const pages: string[] = []
    const links: string[] = []
    const pieces: TextPiece[] = []
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number)
      const content = await page.getTextContent()
      for (const item of content.items) {
        if ('str' in item && item.str.trim() !== '') pieces.push({ page: number, text: item.str, y: item.transform[5] })
      }
      pages.push(
        content.items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : '')).join(''),
      )
      const annotations: Array<{ subtype?: string; url?: string }> = await page.getAnnotations()
      for (const annotation of annotations) {
        if (annotation.subtype === 'Link' && annotation.url) links.push(annotation.url)
      }
    }
    const metadata = await document.getMetadata()
    const info = metadata.info as { Title?: string; Language?: string | null } | undefined
    return { pageCount: document.numPages, pieces, pages, links, title: info?.Title, language: info?.Language ?? undefined }
  } finally {
    await task.destroy()
  }
}

/** All pages as one string with single spaces, for order checks. */
export function flatText(pdf: ReadPdf): string {
  return pdf.pages.join('\n').replace(/\s+/g, ' ').trim()
}
