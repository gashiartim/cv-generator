import type { ReadPdf, TextPiece } from '~/render/testing/read-pdf'

/** Index of the first piece at or after `from` whose text contains `text`. */
function findPiece(pieces: readonly TextPiece[], text: string, from = 0): number {
  return pieces.findIndex((piece, index) => index >= from && piece.text.includes(text))
}

/**
 * Section titles that end a page or are on another page than the first text
 * after them. A title is a piece whose whole text equals the title.
 */
export function orphanTitles(pdf: ReadPdf, titles: readonly string[]): string[] {
  const { pieces } = pdf
  return pieces.flatMap((piece, index) => {
    if (!titles.includes(piece.text.trim())) return []
    const next = pieces[index + 1]
    return next && next.page === piece.page ? [] : [`"${piece.text}" on page ${piece.page}`]
  })
}

export type HeadingWithContent = {
  /** Text that comes just before the heading, to find the right occurrence. */
  after: string
  heading: string
  firstContent: string
}

/** Entry headings that are on another page than the first line of their content. */
export function separatedHeadings(pdf: ReadPdf, pairs: readonly HeadingWithContent[]): string[] {
  return pairs.flatMap(({ after, heading, firstContent }) => {
    const start = findPiece(pdf.pieces, after)
    const headingIndex = findPiece(pdf.pieces, heading, start + 1)
    const contentIndex = findPiece(pdf.pieces, firstContent, headingIndex + 1)
    if (start === -1 || headingIndex === -1 || contentIndex === -1) return [`"${heading}" not found`]
    const headingPage = pdf.pieces[headingIndex]!.page
    const contentPage = pdf.pieces[contentIndex]!.page
    return headingPage === contentPage ? [] : [`"${heading}" on page ${headingPage}, its content on page ${contentPage}`]
  })
}
