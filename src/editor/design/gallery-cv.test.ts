import { describe, expect, it } from 'vitest'
import { setSummaryText, richTextFromPlain, updateContactDetails, updateStyleOptions, setPaperSize, addEntry } from '~/cv'
import { blankCV, sequentialIds } from '~/cv/testing/test-helpers'
import { createGalleryExample, gallerySource, hasOwnContent, inTemplate } from '~/editor/design/gallery-cv'

const NOW = '2026-01-15T10:00:00.000Z'

describe('hasOwnContent', () => {
  it('is false for a new blank CV, also with an empty entry', () => {
    const cv = blankCV()
    expect(hasOwnContent(cv)).toBe(false)
    const experience = cv.sections.find((section) => section.type === 'experience')!
    expect(hasOwnContent(addEntry(cv, sequentialIds('e'), experience.id))).toBe(false)
  })

  it('is true when the contact details or a section have text', () => {
    expect(hasOwnContent(updateContactDetails(blankCV(), { name: 'Ana' }))).toBe(true)
    const cv = blankCV()
    const summary = cv.sections.find((section) => section.type === 'summary')!
    expect(hasOwnContent(setSummaryText(cv, summary.id, richTextFromPlain('Engineer')))).toBe(true)
    expect(hasOwnContent(updateContactDetails(blankCV(), { name: '   ' }))).toBe(false)
  })
})

describe('gallerySource', () => {
  const example = createGalleryExample(NOW)

  it('shows the example CV, with the style options and paper size of the user, when the CV is empty', () => {
    const cv = setPaperSize(updateStyleOptions(blankCV(), { accentColor: '#0f766e', density: 'compact' }), 'letter')
    const source = gallerySource(cv, example)
    expect(source.contactDetails.name).toBe('Jane Doe')
    expect(source.styleOptions).toEqual(cv.styleOptions)
    expect(source.paperSize).toBe('letter')
  })

  it('shows the CV of the user when it has content', () => {
    const cv = updateContactDetails(blankCV(), { name: 'Ana' })
    expect(gallerySource(cv, example)).toBe(cv)
  })
})

describe('inTemplate', () => {
  it('changes only the template id', () => {
    const cv = updateContactDetails(blankCV(), { name: 'Ana' })
    const classic = inTemplate(cv, 'classic')
    expect(classic.templateId).toBe('classic')
    expect({ ...classic, templateId: cv.templateId }).toEqual(cv)
    expect(inTemplate(cv, cv.templateId)).toBe(cv)
  })
})
