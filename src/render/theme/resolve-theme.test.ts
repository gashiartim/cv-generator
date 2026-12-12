import { describe, expect, it } from 'vitest'
import { DEFAULT_STYLE_OPTIONS, type StyleOptions } from '~/cv'
import { resolveTheme } from '~/render/theme/resolve-theme'
import type { BaseTokens } from '~/render/theme/theme'

/** Base tokens of a test template, different from every real template. */
const BASE: BaseTokens = {
  margin: { horizontal: 50, vertical: 40 },
  colors: { text: '#111111', muted: '#555555', rule: '#cccccc' },
  fontSizes: { name: 20, headline: 12, sectionTitle: 12, entryTitle: 10, body: 10, small: 8 },
  spacing: { section: 20, entry: 10, bullet: 2 },
  lineHeight: 1.5,
}

const theme = (styleOptions: Partial<StyleOptions> = {}, paperSize: 'a4' | 'letter' = 'a4') =>
  resolveTheme({
    styleOptions: { ...DEFAULT_STYLE_OPTIONS, ...styleOptions },
    paperSize,
    base: BASE,
    defaultFontPairId: 'inter',
  })

describe('resolveTheme', () => {
  it('maps the paper size to the page size', () => {
    expect(theme({}, 'a4').page.size).toBe('A4')
    expect(theme({}, 'letter').page.size).toBe('LETTER')
  })

  it('uses the base tokens of the template unchanged at normal density', () => {
    const normal = theme({ density: 'normal' })
    expect(normal.fontSizes).toEqual(BASE.fontSizes)
    expect(normal.spacing).toEqual({ ...BASE.spacing, lineHeight: BASE.lineHeight })
    expect(normal.page.marginHorizontal).toBe(BASE.margin.horizontal)
    expect(normal.colors.text).toBe(BASE.colors.text)
  })

  it('uses the accent colour, and the default for a value that is not a hex colour', () => {
    expect(theme({ accentColor: '#0f766e' }).colors.accent).toBe('#0f766e')
    expect(theme({ accentColor: 'url(javascript:x)' }).colors.accent).toBe(DEFAULT_STYLE_OPTIONS.accentColor)
  })

  it('makes compact tighter and relaxed looser than normal', () => {
    const compact = theme({ density: 'compact' })
    const normal = theme({ density: 'normal' })
    const relaxed = theme({ density: 'relaxed' })
    expect(compact.spacing.section).toBeLessThan(normal.spacing.section)
    expect(relaxed.spacing.section).toBeGreaterThan(normal.spacing.section)
    expect(compact.fontSizes.body).toBeLessThan(normal.fontSizes.body)
    expect(compact.spacing.lineHeight).toBeLessThan(normal.spacing.lineHeight)
  })

  it('uses the template font pair for "default" and for an unknown id', () => {
    expect(theme({ fontPairId: 'default' }).fonts.body).toBe('Inter')
    expect(theme({ fontPairId: 'no-such-pair' }).fonts.heading).toBe('Inter')
  })
})
