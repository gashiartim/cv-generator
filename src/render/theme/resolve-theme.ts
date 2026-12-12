import { DEFAULT_STYLE_OPTIONS, type Density, type FontPairId, type PaperSize, type StyleOptions } from '~/cv'
import { resolveFontPair } from '~/render/fonts/font-pairs'
import type { BaseTokens, Theme } from '~/render/theme/theme'

/** Paper size → page size of the PDF library. A Record, so a new paper size fails the type check here. */
const PAGE_SIZES: Record<PaperSize, Theme['page']['size']> = {
  a4: 'A4',
  letter: 'LETTER',
}

/** Factors applied to the base tokens of the template. */
type DensityScale = { fontSize: number; spacing: number; lineHeight: number; margin: number }

const DENSITY_SCALES: Record<Density, DensityScale> = {
  compact: { fontSize: 0.94, spacing: 0.65, lineHeight: 0.93, margin: 0.8 },
  normal: { fontSize: 1, spacing: 1, lineHeight: 1, margin: 1 },
  relaxed: { fontSize: 1.04, spacing: 1.35, lineHeight: 1.07, margin: 1.1 },
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i

function safeAccent(color: string): string {
  return HEX_COLOR.test(color) ? color : DEFAULT_STYLE_OPTIONS.accentColor
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

function scale<T extends Record<string, number>>(values: T, factor: number): T {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, round(value * factor)])) as T
}

export type ThemeInput = {
  styleOptions: StyleOptions
  paperSize: PaperSize
  /** The look of the template at normal density. */
  base: BaseTokens
  /** The font pair of the template, used when the style option is "default". */
  defaultFontPairId: FontPairId
}

/** The one place where style options and paper size change the tokens of a template. */
export function resolveTheme({ styleOptions, paperSize, base, defaultFontPairId }: ThemeInput): Theme {
  const density = DENSITY_SCALES[styleOptions.density] ?? DENSITY_SCALES.normal
  const fontPair = resolveFontPair(styleOptions.fontPairId, defaultFontPairId)
  const margin = scale(base.margin, density.margin)
  return {
    page: {
      size: PAGE_SIZES[paperSize] ?? PAGE_SIZES.a4,
      marginHorizontal: margin.horizontal,
      marginVertical: margin.vertical,
    },
    colors: { ...base.colors, accent: safeAccent(styleOptions.accentColor) },
    fonts: { heading: fontPair.heading, body: fontPair.body },
    fontSizes: scale(base.fontSizes, density.fontSize),
    spacing: { ...scale(base.spacing, density.spacing), lineHeight: round(base.lineHeight * density.lineHeight) },
  }
}
