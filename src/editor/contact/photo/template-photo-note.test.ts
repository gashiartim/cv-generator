import { describe, expect, it } from 'vitest'
import { templatePhotoNote } from '~/editor/contact/photo/template-photo-note'
import type { TemplateSummary } from '~/render'

const template = (id: string, name: string, showsPhoto: boolean) =>
  ({ id, name, defaultFontPairId: 'inter', showsPhoto }) as TemplateSummary

describe('templatePhotoNote', () => {
  it('is null when the selected template shows the photo', () => {
    expect(templatePhotoNote([template('modern', 'Modern', false), template('sidebar', 'Sidebar', true)], 'sidebar')).toBeNull()
  })

  it('names each template with a photo position', () => {
    const list = [template('modern', 'Modern', false), template('a', 'A', true), template('b', 'B', true), template('c', 'C', true)]
    expect(templatePhotoNote(list, 'modern')).toBe(
      'The selected template, Modern, does not show a photo. To show your photo, select A, B or C under Template and style.',
    )
  })

  it('names no other template when no template shows a photo', () => {
    expect(templatePhotoNote([template('modern', 'Modern', false)], 'modern')).toBe(
      'The selected template, Modern, does not show a photo.',
    )
  })
})
