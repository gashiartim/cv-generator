import { describe, expect, it } from 'vitest'
import {
  addEntry,
  addLink,
  addSection,
  createCV,
  hasSameContent,
  markBackedUp,
  migrateCV,
  sectionDefinitions,
  touchCV,
  updateContactDetails,
  type CV,
} from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'

describe('hasSameContent', () => {
  const cv = createCV({ now: '2026-01-01T00:00:00.000Z', locale: 'en-GB', newId: sequentialIds('i') })

  it('leaves out updatedAt and lastBackupAt', () => {
    expect(hasSameContent(cv, markBackedUp(touchCV(cv, '2026-02-01T00:00:00.000Z'), '2026-02-02T00:00:00.000Z'))).toBe(true)
  })

  it('sees each other change', () => {
    expect(hasSameContent(cv, updateContactDetails(cv, { name: 'Jane' }))).toBe(false)
  })

  it('is true for a CV after edits and the same CV read back from stored JSON (key order)', () => {
    const ids = sequentialIds('k')
    let edited: CV = cv
    for (const definition of sectionDefinitions) {
      if (!edited.sections.some((section) => section.type === definition.type)) edited = addSection(edited, ids, definition.type)
    }
    for (const section of edited.sections) edited = addEntry(edited, ids, section.id)
    edited = updateContactDetails(addLink(edited, ids), { name: 'J' })

    const result = migrateCV(JSON.parse(JSON.stringify(edited)), { now: '2026-01-01T00:00:00.000Z', newId: ids })
    expect(result.ok && hasSameContent(edited, result.cv)).toBe(true)
  })
})
