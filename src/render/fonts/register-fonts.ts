import { Font } from '@react-pdf/renderer'
import { fontFamilies, type FontFamily } from '~/render/fonts/font-families'
import { wordBreaks } from '~/render/fonts/word-breaks'

/**
 * Gives the source of a font file for the PDF library: a same-origin URL in the
 * browser (`/fonts/...`), a file path in Node. Never a third-party URL (ADR 0001).
 */
export type FontFileResolver = (file: string) => string

/** The one place that registers fonts and the word-break rule with the PDF library. */
export function registerFonts(resolveFile: FontFileResolver, families: readonly FontFamily[] = fontFamilies): void {
  for (const { family, faces } of families) {
    Font.register({
      family,
      fonts: faces.map((face) => ({
        src: resolveFile(face.file),
        fontWeight: face.fontWeight,
        fontStyle: face.fontStyle,
      })),
    })
  }
  Font.registerHyphenationCallback(wordBreaks)
}
