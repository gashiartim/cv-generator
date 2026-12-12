import type { FontFamily } from '~/render'

/** A CSS string literal. The family names and paths are our own constants; this escapes them anyway. */
function cssString(value: string): string {
  return `"${value.replace(/["\\\n]/g, (char) => `\\${char.charCodeAt(0).toString(16)} `)}"`
}

/**
 * The `@font-face` rules of the font families, from the same files as the PDF.
 * The browser loads a file only when visible text uses that face.
 */
export function fontFaceCss(families: readonly FontFamily[], fileUrl: (file: string) => string): string {
  return families
    .flatMap(({ family, faces }) =>
      faces.map(
        (face) =>
          `@font-face{font-family:${cssString(family)};src:url(${cssString(fileUrl(face.file))}) format("truetype");` +
          `font-weight:${face.fontWeight};font-style:${face.fontStyle};font-display:block}`,
      ),
    )
    .join('\n')
}

/** A CSS `font-family` value for one family. */
export function cssFontFamily(family: string): string {
  return `${cssString(family)}, system-ui, sans-serif`
}
