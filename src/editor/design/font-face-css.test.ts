import { describe, expect, it } from 'vitest'
import { cssFontFamily, fontFaceCss } from '~/editor/design/font-face-css'
import { fontFamilies, fontFileUrl } from '~/render'

describe('fontFaceCss', () => {
  it('declares each face of each family from the files that the app serves', () => {
    const css = fontFaceCss(fontFamilies, fontFileUrl)
    const faceCount = fontFamilies.reduce((count, family) => count + family.faces.length, 0)
    expect(css.match(/@font-face/g)).toHaveLength(faceCount)
    expect(css).toContain('font-family:"Inter";src:url("/fonts/inter/Inter-Regular.ttf") format("truetype");font-weight:400;font-style:normal')
    expect(css).toContain('font-weight:700;font-style:italic')
    // Same origin only (ADR 0001)
    expect(css).not.toMatch(/https?:/)
  })

  it('escapes quotes in names', () => {
    const css = fontFaceCss([{ family: 'A"B', faces: [{ file: 'a.ttf', fontWeight: 400, fontStyle: 'normal' }] }], (f) => f)
    expect(css).toContain('font-family:"A\\22 B"')
    expect(cssFontFamily('Inter')).toBe('"Inter", system-ui, sans-serif')
  })
})
