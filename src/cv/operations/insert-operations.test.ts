import { describe, expect, it } from 'vitest'
import {
  addBullet,
  addEntry,
  addLink,
  createId,
  insertBullet,
  insertEntry,
  insertLink,
  insertSection,
  removeBullet,
  removeEntry,
  removeLink,
  removeSection,
  updateEntry,
  type CV,
} from '~/cv'
import { blankCV, deepFreeze, entriesOf, sectionOfType } from '~/cv/testing/test-helpers'

function threeEntries(): { cv: CV; sectionId: string; ids: string[] } {
  let cv = blankCV()
  const sectionId = sectionOfType(cv, 'experience').id
  for (let i = 0; i < 3; i++) cv = addEntry(cv, createId, sectionId)
  const ids = entriesOf(cv, sectionId).map((entry) => entry.id)
  ids.forEach((id, index) => (cv = updateEntry(cv, sectionId, 'experience', id, { company: `C${index + 1}` })))
  return { cv: deepFreeze(cv), sectionId, ids }
}

describe('insert operations (restore after a delete)', () => {
  it('puts a removed entry back at its position with all its content', () => {
    const { cv, sectionId, ids } = threeEntries()
    const removed = entriesOf(cv, sectionId)[1]!
    const without = removeEntry(cv, sectionId, ids[1]!)
    const restored = insertEntry(without, sectionId, removed, 1)
    expect(restored).toEqual(cv)
  })

  it('does not insert an entry twice or into a section with no entry list', () => {
    const { cv, sectionId } = threeEntries()
    const first = entriesOf(cv, sectionId)[0]!
    expect(insertEntry(cv, sectionId, first, 0)).toBe(cv)
    expect(insertEntry(cv, sectionOfType(cv, 'summary').id, first, 0)).toBe(cv)
  })

  it('puts a bullet, a link and a section back at their positions', () => {
    let cv = blankCV()
    const sectionId = sectionOfType(cv, 'experience').id
    cv = addEntry(cv, createId, sectionId)
    const entryId = entriesOf(cv, sectionId)[0]!.id
    cv = addBullet(addBullet(cv, createId, sectionId, entryId), createId, sectionId, entryId)
    cv = addLink(addLink(cv, createId, 'a.dev'), createId, 'b.dev')
    cv = deepFreeze(cv)

    const bullet = (entriesOf(cv, sectionId)[0]!.bullets as Array<{ id: string; text: [] }>)[0]!
    expect(insertBullet(removeBullet(cv, sectionId, entryId, bullet.id), sectionId, entryId, bullet, 0)).toEqual(cv)

    const link = cv.contactDetails.links[0]!
    expect(insertLink(removeLink(cv, link.id), link, 0)).toEqual(cv)

    const section = cv.sections[2]!
    expect(insertSection(removeSection(cv, section.id), section, 2)).toEqual(cv)
  })

  it('clamps the index to the list bounds', () => {
    const cv = deepFreeze(addLink(blankCV(), createId, 'a.dev'))
    const link = cv.contactDetails.links[0]!
    const restored = insertLink(removeLink(cv, link.id), link, 99)
    expect(restored.contactDetails.links).toEqual([link])
  })
})
