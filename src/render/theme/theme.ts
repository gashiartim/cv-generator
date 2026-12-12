/**
 * The design tokens that a template gets. `resolveTheme` makes them from the
 * style options and the paper size; templates read tokens only.
 * All sizes are in PDF points.
 */
export type Theme = {
  page: {
    size: 'A4' | 'LETTER'
    marginHorizontal: number
    marginVertical: number
  }
  colors: {
    accent: string
    text: string
    muted: string
    rule: string
  }
  fonts: {
    heading: string
    body: string
  }
  fontSizes: {
    name: number
    headline: number
    sectionTitle: number
    entryTitle: number
    body: number
    small: number
  }
  spacing: {
    /** Space above a section title. */
    section: number
    /** Space between entries of a section. */
    entry: number
    /** Space between bullets. */
    bullet: number
    lineHeight: number
  }
}

/**
 * The look of one template at normal density. Each template gives its own base
 * tokens; `resolveTheme` scales them for the density and adds the paper size,
 * the accent colour and the fonts.
 */
export type BaseTokens = {
  margin: { horizontal: number; vertical: number }
  colors: Omit<Theme['colors'], 'accent'>
  fontSizes: Theme['fontSizes']
  spacing: Omit<Theme['spacing'], 'lineHeight'>
  lineHeight: number
}
