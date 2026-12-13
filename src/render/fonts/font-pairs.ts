import type { FontPairId } from '~/cv'

/** A heading font and a body font. The families come from `font-families.ts`. */
export type FontPair = {
  id: FontPairId
  label: string
  heading: string
  body: string
}

/**
 * The fixed list of font pairs (style option "font pair").
 * The style option value "default" means: the default pair of the template.
 */
export const fontPairs: readonly FontPair[] = [
  { id: 'inter', label: 'Inter', heading: 'Inter', body: 'Inter' },
  { id: 'source-serif', label: 'Source Serif', heading: 'Source Serif 4', body: 'Source Serif 4' },
  { id: 'source-serif-inter', label: 'Source Serif and Inter', heading: 'Source Serif 4', body: 'Inter' },
]

export const TEMPLATE_DEFAULT_FONT_PAIR: FontPairId = 'default'

const pairsById = new Map(fontPairs.map((pair) => [pair.id, pair]))

/** The pair for the style option, or the template default when the id is "default" or unknown. */
export function resolveFontPair(id: FontPairId, templateDefault: FontPairId): FontPair {
  const pair = pairsById.get(id) ?? pairsById.get(templateDefault)
  if (!pair) throw new Error(`Unknown default font pair: ${templateDefault}`)
  return pair
}
