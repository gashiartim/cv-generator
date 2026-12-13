import { describe, expect, it } from 'vitest'
import { photoToShow } from '~/render/templates/sidebar/photo'

const PNG = 'data:image/png;base64,iVBORw0KGgo='
const JPEG = 'data:image/jpeg;base64,/9j/4AAQ'
const WEBP = 'data:image/webp;base64,UklGRg=='

describe('photoToShow', () => {
  it('gives a PNG or JPEG photo when the user shows it', () => {
    expect(photoToShow({ photo: { dataUrl: PNG }, showPhoto: true })).toBe(PNG)
    expect(photoToShow({ photo: { dataUrl: JPEG }, showPhoto: true })).toBe(JPEG)
  })

  it('gives nothing when the photo is hidden or missing', () => {
    expect(photoToShow({ photo: { dataUrl: PNG }, showPhoto: false })).toBeNull()
    expect(photoToShow({ photo: null, showPhoto: true })).toBeNull()
  })

  it('leaves out a WebP photo, which the PDF library cannot draw', () => {
    expect(photoToShow({ photo: { dataUrl: WEBP }, showPhoto: true })).toBeNull()
  })
})
