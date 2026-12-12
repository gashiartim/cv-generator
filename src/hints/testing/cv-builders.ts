import {
  addBullet,
  addEntry,
  addSection,
  richTextFromPlain,
  setSectionVisible,
  setSummaryText,
  updateContactDetails,
  updateEntry,
  type CV,
  type EntryPatch,
  type EntryListSectionType,
  type SectionType,
} from '~/cv'
import { blankCV, sectionOfType, sequentialIds } from '~/cv/testing/test-helpers'

/** Test CVs for the hint rules, made only with the operations of `~/cv`. */
export function blank(): CV {
  return blankCV()
}

const ids = sequentialIds('fx')

export function withContact(cv: CV, changes: Parameters<typeof updateContactDetails>[1]): CV {
  return updateContactDetails(cv, changes)
}

export function withSummary(cv: CV, text: string): CV {
  return setSummaryText(cv, sectionOfType(cv, 'summary').id, richTextFromPlain(text))
}

export function withSection(cv: CV, type: SectionType): CV {
  return addSection(cv, ids, type)
}

export function hide(cv: CV, type: SectionType): CV {
  return setSectionVisible(cv, sectionOfType(cv, type).id, false)
}

/** Adds an entry to the first section of the type and returns the CV with the ids of the section and entry. */
export function withEntry<Type extends EntryListSectionType>(
  cv: CV,
  type: Type,
  changes: EntryPatch<Type> = {},
): { cv: CV; sectionId: string; entryId: string } {
  const sectionId = sectionOfType(cv, type).id
  const added = addEntry(cv, ids, sectionId)
  const section = sectionOfType(added, type)
  const entries = 'entries' in section.content ? (section.content.entries as Array<{ id: string }>) : []
  const entryId = entries.at(-1)!.id
  return { cv: updateEntry(added, sectionId, type, entryId, changes), sectionId, entryId }
}

export function withBullet(cv: CV, sectionId: string, entryId: string, text: string): { cv: CV; bulletId: string } {
  const next = addBullet(cv, ids, sectionId, entryId, richTextFromPlain(text))
  const section = next.sections.find((item) => item.id === sectionId)!
  const entries = 'entries' in section.content ? (section.content.entries as Array<{ id: string; bullets?: Array<{ id: string }> }>) : []
  const bulletId = entries.find((entry) => entry.id === entryId)!.bullets!.at(-1)!.id
  return { cv: next, bulletId }
}
