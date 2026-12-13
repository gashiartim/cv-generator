import { describe, expect, it } from 'vitest'
import {
  addBullet,
  addEntry,
  addLink,
  addSection,
  addSkill,
  markBackedUp,
  renameCV,
  renameSection,
  renameSkill,
  setCefrDisplay,
  setPaperSize,
  setPhoto,
  setSectionVisible,
  setShowPhoto,
  setSummaryText,
  setTemplate,
  touchCV,
  updateBullet,
  updateContactDetails,
  updateLink,
  updateStyleOptions,
  type CV,
  createId,
} from '~/cv'
import { blankCV, deepFreeze, entriesOf, NOW, sectionOfType } from '~/cv/testing/test-helpers'

/** A CV with one of each part, to check that setting a current value changes nothing. */
function fullCV() {
  let cv = addLink(blankCV(), createId, 'https://jane.dev', 'Site')
  const experienceId = sectionOfType(cv, 'experience').id
  const skillsId = sectionOfType(cv, 'skills').id
  cv = addEntry(addEntry(cv, createId, experienceId), createId, skillsId)
  const entryId = entriesOf(cv, experienceId)[0]!.id
  const groupId = entriesOf(cv, skillsId)[0]!.id
  cv = addSkill(addBullet(cv, createId, experienceId, entryId, [{ text: 'Shipped' }]), createId, skillsId, groupId, 'React')
  cv = addSection(cv, createId, 'languages')
  return { cv: deepFreeze(cv), experienceId, skillsId, entryId, groupId }
}

describe('a change to the current value returns the same CV', () => {
  const { cv, experienceId, skillsId, entryId, groupId } = fullCV()
  const link = cv.contactDetails.links[0]!
  const experience = sectionOfType(cv, 'experience')
  const summary = sectionOfType(cv, 'summary')
  const languages = sectionOfType(cv, 'languages')
  const bullet = (entriesOf(cv, experienceId)[0]!.bullets as { id: string; text: [] }[])[0]!
  const skill = (entriesOf(cv, skillsId)[0]!.skills as { id: string; name: string }[])[0]!

  const cases: [string, (cv: CV) => CV][] = [
    ['renameCV', (c) => renameCV(c, c.name)],
    ['setTemplate', (c) => setTemplate(c, c.templateId)],
    ['updateStyleOptions', (c) => updateStyleOptions(c, { density: c.styleOptions.density })],
    ['setPaperSize', (c) => setPaperSize(c, c.paperSize)],
    ['touchCV', (c) => touchCV(c, NOW)],
    ['markBackedUp', (c) => markBackedUp(c, c.lastBackupAt as string)],
    ['updateContactDetails', (c) => updateContactDetails(c, { name: c.contactDetails.name })],
    ['updateLink', (c) => updateLink(c, link.id, { url: link.url, label: link.label })],
    ['setPhoto', (c) => setPhoto(c, null)],
    ['setShowPhoto', (c) => setShowPhoto(c, false)],
    ['renameSection', (c) => renameSection(c, experience.id, experience.title)],
    ['setSectionVisible', (c) => setSectionVisible(c, experience.id, true)],
    ['updateBullet', (c) => updateBullet(c, experienceId, entryId, bullet.id, bullet.text)],
    ['renameSkill', (c) => renameSkill(c, skillsId, groupId, skill.id, skill.name)],
    ['setSummaryText', (c) => setSummaryText(c, summary.id, (summary.content as { text: [] }).text)],
    ['setCefrDisplay', (c) => setCefrDisplay(c, languages.id, false)],
  ]

  it.each(cases)('%s', (_name, change) => {
    expect(change(cv)).toBe(cv)
  })
})
