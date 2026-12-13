/**
 * The app serves the font files from `public/fonts` (same origin, ADR 0001).
 * No PDF library here: the editor uses it too (the font pair previews).
 */
export const FONT_BASE_URL = '/fonts/'

/** The browser URL of a font file. `file` is relative to `public/fonts`, as in `font-families.ts`. */
export function fontFileUrl(file: string): string {
  return `${FONT_BASE_URL}${file}`
}
