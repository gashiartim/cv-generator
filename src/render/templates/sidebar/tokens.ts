import type { BaseTokens } from '~/render/theme/theme'

/** The look of Sidebar at normal density. `margin.horizontal` is the outer margin of each column. */
export const sidebarTokens: BaseTokens = {
  margin: { horizontal: 34, vertical: 40 },
  colors: { text: '#1f2937', muted: '#4b5563', rule: '#d1d5db' },
  fontSizes: { name: 21, headline: 11, sectionTitle: 11, entryTitle: 10.5, body: 9.5, small: 8.5 },
  spacing: { section: 16, entry: 8, bullet: 2 },
  lineHeight: 1.45,
}

/**
 * The column proportion. Percentages of the page width, so A4 and US Letter
 * keep the same proportion. The narrow column is a little under a third.
 */
export const SIDEBAR_WIDTH = '33%'
export const MAIN_WIDTH = '67%'

/** Space between the narrow column and the main text, as a share of the outer margin. */
export const GUTTER_FACTOR = 0.85

/** The photo is a circle of this size, in points (about 3 cm). */
export const PHOTO_SIZE = 84
