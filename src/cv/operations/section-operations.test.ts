import { describe, expect, it } from 'vitest'
import {
  addEntry,
  addSection,
  duplicateSection,
  moveSection,
  removeSection,
  renameSection,
  SECTION_TYPES,
  setSectionVisible,
  type CV,
  createId,
} from '~/cv'
import { allIds, blankCV, deepFreeze, entriesOf, sectionOfType, withoutIds } from '~/cv/testing/test-helpers'

const types = (cv: CV) => cv.sections.map((section) => section.type)

describe('section operations', () => {
  it.each(SECTION_TYPES)('adds a %s section at the end with its default title', (type) => {
    const cv = addSection(deepFreeze(blankCV()), createId, type)
    const added = cv.sections.at(-1)

    expect(cv.sections).toHaveLength(5)
    expect(added?.type).toBe(type)
    expect(added?.visible).toBe(true)
    expect(added?.title).not.toBe('')
  })

  it('adds a custom section with a user-given title, more than once', () => {
    let cv = addSection(deepFreeze(blankCV()), createId, 'custom', 'Volunteering')
    cv = addSection(cv, createId, 'custom', 'Awards')

    expect(cv.sections.slice(-2).map((section) => [section.type, section.title])).toEqual([
      ['custom', 'Volunteering'],
      ['custom', 'Awards'],
    ])
  })

  it('removes a section', () => {
    const cv = deepFreeze(blankCV())

    expect(types(removeSection(cv, sectionOfType(cv, 'education').id))).toEqual(['summary', 'experience', 'skills'])
  })

  it('moves a section to a new position', () => {
    const cv = deepFreeze(blankCV())
    const skills = sectionOfType(cv, 'skills')

    expect(types(moveSection(cv, skills.id, 0))).toEqual(['skills', 'summary', 'experience', 'education'])
    expect(types(moveSection(cv, sectionOfType(cv, 'summary').id, 1))).toEqual([
      'experience',
      'summary',
      'education',
      'skills',
    ])
  })

  it('clamps the target position to the list', () => {
    const cv = deepFreeze(blankCV())

    expect(types(moveSection(cv, sectionOfType(cv, 'summary').id, 99))).toEqual([
      'experience',
      'education',
      'skills',
      'summary',
    ])
    expect(moveSection(cv, sectionOfType(cv, 'summary').id, -5)).toBe(cv)
  })

  it('renames a section', () => {
    const cv = deepFreeze(blankCV())
    const renamed = renameSection(cv, sectionOfType(cv, 'experience').id, 'Berufserfahrung')

    expect(sectionOfType(renamed, 'experience').title).toBe('Berufserfahrung')
  })

  it('hides and shows a section and keeps its content', () => {
    const base = blankCV()
    const experience = sectionOfType(base, 'experience')
    const cv = deepFreeze(addEntry(base, createId, experience.id))

    const hidden = setSectionVisible(cv, experience.id, false)
    expect(sectionOfType(hidden, 'experience').visible).toBe(false)
    expect(entriesOf(hidden, experience.id)).toHaveLength(1)
    expect(sectionOfType(setSectionVisible(hidden, experience.id, true), 'experience').visible).toBe(true)
  })

  it('duplicates a section directly after it, with new ids', () => {
    const base = blankCV()
    const experience = sectionOfType(base, 'experience')
    const cv = deepFreeze(addEntry(base, createId, experience.id))

    const result = duplicateSection(cv, createId, experience.id)
    const [original, copy] = result.sections.filter((section) => section.type === 'experience')

    expect(types(result)).toEqual(['summary', 'experience', 'experience', 'education', 'skills'])
    expect(withoutIds(copy)).toEqual(withoutIds(original))
    expect(allIds(copy).some((id) => allIds(original).includes(id))).toBe(false)
  })

  it('returns the same CV for an unknown section id', () => {
    const cv = deepFreeze(blankCV())

    expect(removeSection(cv, 'missing')).toBe(cv)
    expect(moveSection(cv, 'missing', 0)).toBe(cv)
    expect(renameSection(cv, 'missing', 'x')).toBe(cv)
    expect(setSectionVisible(cv, 'missing', false)).toBe(cv)
    expect(duplicateSection(cv, createId, 'missing')).toBe(cv)
  })
})
