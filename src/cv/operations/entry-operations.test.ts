import { describe, expect, it } from 'vitest'
import {
  addBullet,
  addEntry,
  addSection,
  duplicateEntry,
  moveEntry,
  PRESENT,
  removeEntry,
  SECTION_TYPES,
  updateEntry,
  monthYear,
  type CV,
  createId,
} from '~/cv'
import { allIds, blankCV, deepFreeze, entriesOf, sectionOfType, withoutIds } from '~/cv/testing/test-helpers'

function cvWithThreeJobs(): { cv: CV; sectionId: string; ids: string[] } {
  let cv = blankCV()
  const sectionId = sectionOfType(cv, 'experience').id
  cv = addEntry(addEntry(addEntry(cv, createId, sectionId), createId, sectionId), createId, sectionId)
  const ids = entriesOf(cv, sectionId).map((entry) => entry.id)
  ids.forEach((id, index) => {
    cv = updateEntry(cv, sectionId, 'experience', id, { company: `Company ${index + 1}` })
  })
  return { cv: deepFreeze(cv), sectionId, ids }
}

const companies = (cv: CV, sectionId: string) => entriesOf(cv, sectionId).map((entry) => entry.company)

describe('entry operations', () => {
  it.each(SECTION_TYPES.filter((type) => type !== 'summary'))('adds an empty %s entry', (type) => {
    const base = addSection(blankCV(), createId, type)
    const sectionId = base.sections.at(-1)!.id

    const entries = entriesOf(addEntry(deepFreeze(base), createId, sectionId), sectionId)

    expect(entries).toHaveLength(1)
    expect(typeof entries[0]?.id).toBe('string')
  })

  it('does nothing for a section with no entries (Summary)', () => {
    const cv = deepFreeze(blankCV())

    expect(addEntry(cv, createId, sectionOfType(cv, 'summary').id)).toBe(cv)
  })

  it('updates the fields of one entry and keeps its id', () => {
    const { cv, sectionId, ids } = cvWithThreeJobs()

    const updated = updateEntry(cv, sectionId, 'experience', ids[1]!, {
      role: 'Engineer',
      startDate: monthYear(2020, 1),
      endDate: PRESENT,
    })

    expect(entriesOf(updated, sectionId)[1]).toMatchObject({
      id: ids[1],
      company: 'Company 2',
      role: 'Engineer',
      startDate: { kind: 'date', year: 2020, month: 1 },
      endDate: { kind: 'present' },
    })
    expect(companies(updated, sectionId)).toEqual(['Company 1', 'Company 2', 'Company 3'])
  })

  it('cannot change the id of an entry', () => {
    const { cv, sectionId, ids } = cvWithThreeJobs()

    const updated = updateEntry(cv, sectionId, 'experience', ids[0]!, { id: 'other' } as never)

    expect(entriesOf(updated, sectionId)[0]?.id).toBe(ids[0])
  })

  it('does nothing when the section has a different type', () => {
    const base = blankCV()
    const educationId = sectionOfType(base, 'education').id
    const withEntry = addEntry(base, createId, educationId)
    const entryId = entriesOf(withEntry, educationId)[0]!.id
    const cv = deepFreeze(withEntry)

    expect(updateEntry(cv, educationId, 'experience', entryId, { role: 'Engineer' })).toBe(cv)
  })

  it('returns the same CV when the values do not change', () => {
    const { cv, sectionId, ids } = cvWithThreeJobs()

    expect(updateEntry(cv, sectionId, 'experience', ids[0]!, { company: 'Company 1' })).toBe(cv)
    expect(updateEntry(cv, sectionId, 'experience', ids[0]!, {})).toBe(cv)
  })

  it('removes an entry', () => {
    const { cv, sectionId, ids } = cvWithThreeJobs()

    expect(companies(removeEntry(cv, sectionId, ids[0]!), sectionId)).toEqual(['Company 2', 'Company 3'])
  })

  it('moves an entry up and down', () => {
    const { cv, sectionId, ids } = cvWithThreeJobs()

    expect(companies(moveEntry(cv, sectionId, ids[2]!, 1), sectionId)).toEqual(['Company 1', 'Company 3', 'Company 2'])
    expect(companies(moveEntry(cv, sectionId, ids[0]!, 1), sectionId)).toEqual(['Company 2', 'Company 1', 'Company 3'])
  })

  it('duplicates an entry directly after it, with new ids for the entry and its bullets', () => {
    const { cv: base, sectionId, ids } = cvWithThreeJobs()
    const cv = deepFreeze(addBullet(base, createId, sectionId, ids[0]!, [{ text: 'Led a team' }]))

    const result = duplicateEntry(cv, createId, sectionId, ids[0]!)
    const [original, copy] = entriesOf(result, sectionId)

    expect(companies(result, sectionId)).toEqual(['Company 1', 'Company 1', 'Company 2', 'Company 3'])
    expect(withoutIds(copy)).toEqual(withoutIds(original))
    expect(allIds(copy).some((id) => allIds(original).includes(id))).toBe(false)
  })

  it('returns the same CV for an unknown section or entry id', () => {
    const { cv, sectionId } = cvWithThreeJobs()

    expect(addEntry(cv, createId, 'missing')).toBe(cv)
    expect(updateEntry(cv, sectionId, 'experience', 'missing', {})).toBe(cv)
    expect(removeEntry(cv, sectionId, 'missing')).toBe(cv)
    expect(moveEntry(cv, 'missing', 'missing', 0)).toBe(cv)
    expect(duplicateEntry(cv, createId, sectionId, 'missing')).toBe(cv)
  })

  it('changes no other section', () => {
    const { cv, sectionId, ids } = cvWithThreeJobs()

    const updated = removeEntry(cv, sectionId, ids[0]!)

    expect(updated.sections.filter((section) => section.id !== sectionId)).toEqual(
      cv.sections.filter((section) => section.id !== sectionId),
    )
  })
})
