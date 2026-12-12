import { DEFAULT_STYLE_OPTIONS, type Density, type FontPairId, type PaperSize, type StyleOptions } from '~/cv'
import { resolveFontPair } from '~/render/fonts/font-pairs'
import type { Theme } from '~/render/theme/theme'

/** Paper size → page size of the PDF library. A Record, so a new paper size fails the type check here. */
const PAGE_SIZES: Record<PaperSize, Theme['page']['size']> = {
  a4: 'A4',
  letter: 'LETTER',
}

type DensityScale = { fontSize: number; spacing: number; lineHeight: number; margin: number }

const DENSITY_SCALES: Record<Density, DensityScale> = {
  compact: { fontSize: 0.94, spacing: 0.65, lineHeight: 1.3, margin: 0.8 },
  normal: { fontSize: 1, spacing: 1, lineHeight: 1.4, margin: 1 },
  relaxed: { fontSize: 1.04, spacing: 1.35, lineHeight: 1.5, margin: 1.1 },
}

const BASE_FONT_SIZES: Theme['fontSizes'] = {
  name: 24,
  headline: 12,
  sectionTitle: 11,
  entryTitle: 10.5,
  body: 9.5,
  small: 8.5,
}

const BASE_SPACING = { section: 10, entry: 6, bullet: 1.5 }

const BASE_MARGIN = { horizontal: 44, vertical: 36 }

const COLORS = { text: '#1f2937', muted: '#4b5563', rule: '#d1d5db' }

const HEX_COLOR = /^#[0-9a-f]{6}$/i

function safeAccent(color: string): string {
  return HEX_COLOR.test(color) ? color : DEFAULT_STYLE_OPTIONS.accentColor
}

function scale<T extends Record<string, number>>(values: T, factor: number): T {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Math.round(value * factor * 10) / 10])) as T
}

export type ThemeInput = {
  styleOptions: StyleOptions
  paperSize: PaperSize
  /** The font pair of the template, used when the style option is "default". */
  defaultFontPairId: FontPairId
}

/** The one place where style options and paper size become design tokens. */
export function resolveTheme({ styleOptions, paperSize, defaultFontPairId }: ThemeInput): Theme {
  const density = DENSITY_SCALES[styleOptions.density] ?? DENSITY_SCALES.normal
  const fontPair = resolveFontPair(styleOptions.fontPairId, defaultFontPairId)
  const margin = scale(BASE_MARGIN, density.margin)
  return {
    page: {
      size: PAGE_SIZES[paperSize] ?? PAGE_SIZES.a4,
      marginHorizontal: margin.horizontal,
      marginVertical: margin.vertical,
    },
    colors: { ...COLORS, accent: safeAccent(styleOptions.accentColor) },
    fonts: { heading: fontPair.heading, body: fontPair.body },
    fontSizes: scale(BASE_FONT_SIZES, density.fontSize),
    spacing: { ...scale(BASE_SPACING, density.spacing), lineHeight: density.lineHeight },
  }
}
