import { describe, expect, it } from 'vitest'
import { DEFAULT_STYLE_OPTIONS, type StyleOptions } from '~/cv'
import { resolveTheme } from '~/render/theme/resolve-theme'

const theme = (styleOptions: Partial<StyleOptions> = {}, paperSize: 'a4' | 'letter' = 'a4') =>
  resolveTheme({ styleOptions: { ...DEFAULT_STYLE_OPTIONS, ...styleOptions }, paperSize, defaultFontPairId: 'inter' })

describe('resolveTheme', () => {
  it('maps the paper size to the page size', () => {
    expect(theme({}, 'a4').page.size).toBe('A4')
    expect(theme({}, 'letter').page.size).toBe('LETTER')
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
  })

  it('uses the template font pair for "default" and for an unknown id', () => {
    expect(theme({ fontPairId: 'default' }).fonts.body).toBe('Inter')
    expect(theme({ fontPairId: 'no-such-pair' }).fonts.heading).toBe('Inter')
  })
})
