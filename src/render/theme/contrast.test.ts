import { describe, expect, it } from 'vitest'
import { accentPresets } from '~/render/theme/accent-presets'
import { contrastRatio, isHexColor, MIN_TEXT_CONTRAST, readableShade } from '~/render/theme/contrast'

describe('contrastRatio', () => {
  it('gives the WCAG ratios of known colour pairs', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
    // Same result in both orders
    expect(contrastRatio('#ffffff', '#767676')).toBeCloseTo(4.54, 2)
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
    expect(contrastRatio('#2563EB', '#ffffff')).toBeCloseTo(5.17, 2)
  })

  it('gives null for a value that is not #rrggbb', () => {
    expect(contrastRatio('blue', '#ffffff')).toBeNull()
    expect(contrastRatio('#fff', '#ffffff')).toBeNull()
    expect(isHexColor('#12abEF')).toBe(true)
    expect(isHexColor('12abef')).toBe(false)
  })
})

describe('readableShade', () => {
  it('keeps a colour that is already readable on white', () => {
    expect(readableShade('#2563EB')).toBe('#2563eb')
  })

  it.each(['#ffff00', '#7dd3fc', '#fca5a5', '#ffffff', '#22c55e'])(
    'makes %s darker until it has 4.5:1 on white, and not much darker than needed',
    (color) => {
      const shade = readableShade(color)!
      const result = contrastRatio(shade, '#ffffff')!
      expect(result).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST)
      expect(result).toBeLessThan(MIN_TEXT_CONTRAST + 0.2)
    },
  )

  it('gives null for an invalid colour', () => {
    expect(readableShade('red')).toBeNull()
  })
})

describe('the accent presets', () => {
  it.each(accentPresets)('$name has at least 4.5:1 on the white page', ({ color }) => {
    expect(contrastRatio(color, '#ffffff')).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST)
  })

  it('have different colours and names', () => {
    expect(new Set(accentPresets.map((preset) => preset.color)).size).toBe(accentPresets.length)
    expect(new Set(accentPresets.map((preset) => preset.name)).size).toBe(accentPresets.length)
  })
})
