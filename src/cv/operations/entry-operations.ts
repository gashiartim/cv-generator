import type { CV } from '~/cv/model/cv'
import { cloneWithNewIds } from '~/cv/operations/clone-with-new-ids'
import { append, duplicateById, moveById, removeById, replaceById } from '~/cv/operations/list'
import { mapSection } from '~/cv/operations/section-access'
import { getSectionDefinition, type Section, type SectionContentOf } from '~/cv/sections/registry'
import { hasEntryFactory, type WithId } from '~/cv/sections/section-definition'

type EntryListSection = Extract<Section, { content: { entries: unknown[] } }>

/** The section types whose content is a list of entries (all types except Summary). */
export type EntryListSectionType = EntryListSection['type']

export type EntryOf<Type extends EntryListSectionType> =
  SectionContentOf<Type> extends { entries: (infer Entry)[] } ? Entry : never

export type EntryPatch<Type extends EntryListSectionType> = Partial<Omit<EntryOf<Type>, 'id'>>

function hasEntryList(content: unknown): content is { entries: WithId[] } {
  return typeof content === 'object' && content !== null && Array.isArray((content as { entries?: unknown }).entries)
}

/**
 * Changes the entry list of one section. Nothing changes when the section does
 * not exist or has no entry list.
 */
export function mapEntries(cv: CV, sectionId: string, update: (entries: WithId[]) => WithId[]): CV {
  return mapSection(cv, sectionId, (section) => {
    if (!hasEntryList(section.content)) return section
    const entries = update(section.content.entries)
    if (entries === section.content.entries) return section
    return { ...section, content: { ...section.content, entries } } as Section
  })
}

/** Adds an empty entry of the section type at the end. */
export function addEntry(cv: CV, sectionId: string): CV {
  return mapSection(cv, sectionId, (section) => {
    const definition = getSectionDefinition(section.type)
    if (!definition || !hasEntryFactory(definition) || !hasEntryList(section.content)) return section
    const entries = append(section.content.entries, definition.createEntry())
    return { ...section, content: { ...section.content, entries } } as Section
  })
}

/**
 * Changes fields of one entry. Set the type parameter to get the fields of
 * that section type, for example `updateEntry<'experience'>(...)`.
 */
export function updateEntry<Type extends EntryListSectionType = EntryListSectionType>(
  cv: CV,
  sectionId: string,
  entryId: string,
  patch: EntryPatch<Type>,
): CV {
  return mapEntries(cv, sectionId, (entries) =>
    replaceById(entries, entryId, (entry) => ({ ...entry, ...patch, id: entry.id })),
  )
}

export function removeEntry(cv: CV, sectionId: string, entryId: string): CV {
  return mapEntries(cv, sectionId, (entries) => removeById(entries, entryId))
}

export function moveEntry(cv: CV, sectionId: string, entryId: string, toIndex: number): CV {
  return mapEntries(cv, sectionId, (entries) => moveById(entries, entryId, toIndex))
}

/** Inserts a copy (with new ids) directly after the entry. */
export function duplicateEntry(cv: CV, sectionId: string, entryId: string): CV {
  return mapEntries(cv, sectionId, (entries) => duplicateById(entries, entryId, (entry) => cloneWithNewIds(entry)))
}
