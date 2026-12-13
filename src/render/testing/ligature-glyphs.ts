import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs'
import type { PdfBytes } from '~/render/renderer'

type DrawnGlyph = { unicode?: string }

/**
 * The text of each glyph in the PDF that stands for more than one character (a
 * ligature such as "fi"). A text reader that does not split such a glyph loses
 * letters, so a template must not produce one.
 */
export async function ligatureGlyphs(bytes: PdfBytes): Promise<string[]> {
  const task = getDocument({ data: bytes.slice() })
  const document = await task.promise
  try {
    const found: string[] = []
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number)
      const { fnArray, argsArray } = await page.getOperatorList()
      fnArray.forEach((fn, index) => {
        if (fn !== OPS.showText) return
        const glyphs = argsArray[index][0] as readonly DrawnGlyph[]
        for (const glyph of glyphs) if ((glyph.unicode?.length ?? 0) > 1) found.push(glyph.unicode as string)
      })
    }
    return found
  } finally {
    await task.destroy()
  }
}
