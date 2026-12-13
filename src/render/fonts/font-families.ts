/**
 * The font files that the app serves itself (from `public/fonts`). All have an
 * open licence; the licence file is next to the font files.
 * To add a family: put the files and the licence in `public/fonts/<family>/`
 * and add an entry here.
 */
export type FontFace = {
  /** Path relative to `public/fonts`. */
  file: string
  fontWeight: 400 | 700
  fontStyle: 'normal' | 'italic'
}

export type FontFamily = {
  family: string
  faces: readonly FontFace[]
}

export const fontFamilies: readonly FontFamily[] = [
  {
    family: 'Inter',
    faces: [
      { file: 'inter/Inter-Regular.ttf', fontWeight: 400, fontStyle: 'normal' },
      { file: 'inter/Inter-Italic.ttf', fontWeight: 400, fontStyle: 'italic' },
      { file: 'inter/Inter-Bold.ttf', fontWeight: 700, fontStyle: 'normal' },
      { file: 'inter/Inter-BoldItalic.ttf', fontWeight: 700, fontStyle: 'italic' },
    ],
  },
  {
    family: 'Source Serif 4',
    faces: [
      { file: 'source-serif-4/SourceSerif4-Regular.ttf', fontWeight: 400, fontStyle: 'normal' },
      { file: 'source-serif-4/SourceSerif4-Italic.ttf', fontWeight: 400, fontStyle: 'italic' },
      { file: 'source-serif-4/SourceSerif4-Bold.ttf', fontWeight: 700, fontStyle: 'normal' },
      { file: 'source-serif-4/SourceSerif4-BoldItalic.ttf', fontWeight: 700, fontStyle: 'italic' },
    ],
  },
]
