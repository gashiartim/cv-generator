import { describe, expect, it } from 'vitest'
import {
  addEntry,
  addSection,
  addSkill,
  moveEntry,
  moveSkill,
  removeSkill,
  renameSkill,
  setCefrDisplay,
  setSummaryText,
  updateEntry,
  updateSectionContent,
  type CV,
  createId,
} from '~/cv'
import { blankCV, deepFreeze, entriesOf, sectionById, sectionOfType } from '~/cv/testing/test-helpers'

describe('skills', () => {
  function skillsCV() {
    let cv = blankCV()
    const sectionId = sectionOfType(cv, 'skills').id
    cv = addEntry(addEntry(cv, createId, sectionId), createId, sectionId)
    const [frontend, backend] = entriesOf(cv, sectionId).map((group) => group.id)
    cv = updateEntry(cv, sectionId, 'skills', frontend!, { name: 'Frontend' })
    cv = updateEntry(cv, sectionId, 'skills', backend!, { name: 'Backend' })
    for (const name of ['React', 'CSS', 'TypeScript']) cv = addSkill(cv, createId, sectionId, frontend!, name)
    return { cv: deepFreeze(cv), sectionId, groupId: frontend!, otherGroupId: backend! }
  }

  const skillNames = (cv: CV, sectionId: string, groupId: string) =>
    (entriesOf(cv, sectionId).find((group) => group.id === groupId)?.skills as { id: string; name: string }[]).map(
      (skill) => skill.name,
    )
  const skillIds = (cv: CV, sectionId: string, groupId: string) =>
    (entriesOf(cv, sectionId).find((group) => group.id === groupId)?.skills as { id: string }[]).map((s) => s.id)

  it('keeps skill groups as named, ordered entries', () => {
    const { cv, sectionId, groupId, otherGroupId } = skillsCV()

    expect(entriesOf(cv, sectionId).map((group) => group.name)).toEqual(['Frontend', 'Backend'])
    expect(entriesOf(moveEntry(cv, sectionId, otherGroupId, 0), sectionId).map((group) => group.name)).toEqual([
      'Backend',
      'Frontend',
    ])
    expect(skillNames(cv, sectionId, groupId)).toEqual(['React', 'CSS', 'TypeScript'])
  })

  it('renames, removes and moves a skill in its group', () => {
    const { cv, sectionId, groupId } = skillsCV()
    const [react, css, typescript] = skillIds(cv, sectionId, groupId)

    expect(skillNames(renameSkill(cv, sectionId, groupId, css!, 'Tailwind'), sectionId, groupId)).toEqual([
      'React',
      'Tailwind',
      'TypeScript',
    ])
    expect(skillNames(removeSkill(cv, sectionId, groupId, react!), sectionId, groupId)).toEqual(['CSS', 'TypeScript'])
    expect(skillNames(moveSkill(cv, sectionId, groupId, typescript!, 0), sectionId, groupId)).toEqual([
      'TypeScript',
      'React',
      'CSS',
    ])
  })

  it('does not change other groups or a section of another type', () => {
    const { cv, sectionId, groupId, otherGroupId } = skillsCV()
    const summaryId = sectionOfType(cv, 'summary').id

    expect(skillNames(addSkill(cv, createId, sectionId, groupId, 'Vue'), sectionId, otherGroupId)).toEqual([])
    expect(addSkill(cv, createId, summaryId, groupId, 'Vue')).toBe(cv)
    expect(addSkill(cv, createId, sectionId, 'missing', 'Vue')).toBe(cv)
  })
})

describe('languages', () => {
  it('sets the language level and selects the CEFR display', () => {
    const base = addSection(blankCV(), createId, 'languages')
    const sectionId = base.sections.at(-1)!.id
    const withEntry = addEntry(base, createId, sectionId)
    const entryId = entriesOf(withEntry, sectionId)[0]!.id
    const cv = deepFreeze(updateEntry(withEntry, sectionId, 'languages', entryId, { name: 'German', level: 'fluent' }))

    expect(entriesOf(cv, sectionId)[0]).toMatchObject({ name: 'German', level: 'fluent' })
    expect(sectionById(cv, sectionId).content).toMatchObject({ showCefr: false })
    expect(sectionById(setCefrDisplay(cv, sectionId, true), sectionId).content).toMatchObject({ showCefr: true })
  })

  it('does nothing for a section of another type', () => {
    const cv = deepFreeze(blankCV())

    expect(setCefrDisplay(cv, sectionOfType(cv, 'skills').id, true)).toBe(cv)
  })
})

describe('summary', () => {
  it('sets the summary text', () => {
    const cv = deepFreeze(blankCV())
    const sectionId = sectionOfType(cv, 'summary').id

    const result = setSummaryText(cv, sectionId, [{ text: 'Frontend engineer, ' }, { text: '8 years', bold: true }])

    expect(sectionById(result, sectionId).content).toEqual({
      text: [{ text: 'Frontend engineer, ' }, { text: '8 years', bold: true }],
    })
  })

  it('does nothing for a section of another type', () => {
    const cv = deepFreeze(blankCV())

    expect(setSummaryText(cv, sectionOfType(cv, 'experience').id, [{ text: 'x' }])).toBe(cv)
  })
})

describe('updateSectionContent', () => {
  it('changes the content of a section of the given type only', () => {
    const cv = deepFreeze(blankCV())
    const summaryId = sectionOfType(cv, 'summary').id

    const result = updateSectionContent(cv, summaryId, 'summary', () => ({ text: [{ text: 'Hi' }] }))

    expect(sectionById(result, summaryId).content).toEqual({ text: [{ text: 'Hi' }] })
    expect(updateSectionContent(cv, summaryId, 'skills', (content) => content)).toBe(cv)
  })
})
