import { describe, expect, it } from 'vitest'
import { contrastRatio, MIN_TEXT_CONTRAST, sidebarPalette } from '~/render/templates/sidebar/colors'

/** A sweep of the colour space: every 6-digit hex colour with channels in steps of 15 (5832 colours). */
function sweep(): string[] {
  const steps = Array.from({ length: 18 }, (_, index) => index * 15)
  const hex = (value: number) => value.toString(16).padStart(2, '0')
  return steps.flatMap((red) => steps.flatMap((green) => steps.map((blue) => `#${hex(red)}${hex(green)}${hex(blue)}`)))
}

describe('sidebarPalette', () => {
  it('uses the accent colour as the background of the narrow column', () => {
    expect(sidebarPalette('#2563EB').background).toBe('#2563eb')
  })

  it('uses white text on a dark accent and black text on a light accent', () => {
    expect(sidebarPalette('#1e3a8a').text).toBe('#ffffff')
    expect(sidebarPalette('#facc15').text).toBe('#000000')
  })

  it('keeps a readable accent unchanged on the white main column', () => {
    expect(sidebarPalette('#1e3a8a').accentOnWhite).toBe('#1e3a8a')
  })

  it.each(['text', 'muted'] as const)(
    'gives %s with a contrast of at least 4.5:1 on the accent, for every accent colour',
    (key) => {
      const failures = sweep().filter((accent) => contrastRatio(sidebarPalette(accent)[key], accent) < MIN_TEXT_CONTRAST)
      expect(failures).toEqual([])
    },
  )

  it('gives accent text with a contrast of at least 4.5:1 on white, for every accent colour', () => {
    const failures = sweep().filter(
      (accent) => contrastRatio(sidebarPalette(accent).accentOnWhite, '#ffffff') < MIN_TEXT_CONTRAST,
    )
    expect(failures).toEqual([])
  })
})

describe('contrastRatio', () => {
  it('gives the WCAG values for known pairs', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  })
})
