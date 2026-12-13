export const PAPER_SIZES = ['a4', 'letter'] as const
export type PaperSize = (typeof PAPER_SIZES)[number]

const LETTER_REGIONS = ['US', 'CA']

function regionOf(locale: string): string | undefined {
  try {
    return new Intl.Locale(locale).maximize().region
  } catch {
    return undefined
  }
}

/** Letter for US and Canada locales, A4 for all others. */
export function defaultPaperSize(locale?: string): PaperSize {
  if (!locale) return 'a4'
  const region = regionOf(locale)
  return region !== undefined && LETTER_REGIONS.includes(region) ? 'letter' : 'a4'
}
