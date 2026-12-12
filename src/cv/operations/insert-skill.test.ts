import { describe, expect, it } from 'vitest'
import { addEntry, addSkill, createId, insertSkill, removeSkill, type CV, type EntryOf } from '~/cv'
import { blankCV, deepFreeze, entriesOf, sectionOfType } from '~/cv/testing/test-helpers'

function skillsCV() {
  let cv = blankCV()
  const sectionId = sectionOfType(cv, 'skills').id
  cv = addEntry(cv, createId, sectionId)
  const groupId = entriesOf(cv, sectionId)[0]!.id
  for (const name of ['React', 'CSS', 'TypeScript']) cv = addSkill(cv, createId, sectionId, groupId, name)
  return { cv: deepFreeze(cv), sectionId, groupId }
}

const skillsOf = (cv: CV, sectionId: string, groupId: string) =>
  (entriesOf(cv, sectionId).find((group) => group.id === groupId) as EntryOf<'skills'>).skills

describe('insertSkill (restore after a delete)', () => {
  it('puts a removed skill back at its position', () => {
    const { cv, sectionId, groupId } = skillsCV()
    const css = skillsOf(cv, sectionId, groupId)[1]!
    const restored = insertSkill(removeSkill(cv, sectionId, groupId, css.id), sectionId, groupId, css, 1)
    expect(restored).toEqual(cv)
  })

  it('does not insert a skill twice, into a missing group or into another section type', () => {
    const { cv, sectionId, groupId } = skillsCV()
    const react = skillsOf(cv, sectionId, groupId)[0]!
    expect(insertSkill(cv, sectionId, groupId, react, 2)).toBe(cv)
    expect(insertSkill(cv, sectionId, 'missing', { id: 'new', name: 'Go' }, 0)).toBe(cv)
    expect(insertSkill(cv, sectionOfType(cv, 'summary').id, groupId, { id: 'new', name: 'Go' }, 0)).toBe(cv)
  })

  it('clamps the index to the list bounds', () => {
    const { cv, sectionId, groupId } = skillsCV()
    const next = insertSkill(cv, sectionId, groupId, { id: 'new', name: 'Go' }, 99)
    expect(skillsOf(next, sectionId, groupId).map((skill) => skill.name)).toEqual(['React', 'CSS', 'TypeScript', 'Go'])
  })
})
