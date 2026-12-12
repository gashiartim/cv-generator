import type { CV } from '~/cv/model/cv'
import type { IdFactory } from '~/cv/model/id'
import { cloneWithNewIds } from '~/cv/operations/clone-with-new-ids'
import { append, duplicateById, insertAt, moveById, removeById, replaceById } from '~/cv/operations/list'
import { patch } from '~/cv/operations/patch'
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

function withEntries(section: Section, update: (entries: WithId[]) => WithId[]): Section {
  if (!hasEntryList(section.content)) return section
  const entries = update(section.content.entries)
  if (entries === section.content.entries) return section
  return { ...section, content: { ...section.content, entries } } as Section
}

/**
 * Changes the entry list of one section. Nothing changes when the section does
 * not exist or has no entry list.
 */
export function mapEntries(cv: CV, sectionId: string, update: (entries: WithId[]) => WithId[]): CV {
  return mapSection(cv, sectionId, (section) => withEntries(section, update))
}

/** Adds an empty entry of the section type at the end. */
export function addEntry(cv: CV, newId: IdFactory, sectionId: string): CV {
  return mapSection(cv, sectionId, (section) => {
    const definition = getSectionDefinition(section.type)
    if (!definition || !hasEntryFactory(definition)) return section
    return withEntries(section, (entries) => append(entries, definition.createEntry(newId)))
  })
}

/**
 * Changes fields of one entry. The type names the section type and sets the
 * fields that the changes can have. Nothing changes when the section has a
 * different type.
 */
export function updateEntry<Type extends EntryListSectionType>(
  cv: CV,
  sectionId: string,
  type: Type,
  entryId: string,
  changes: EntryPatch<Type>,
): CV {
  return mapSection(cv, sectionId, (section) => {
    if (section.type !== type) return section
    return withEntries(section, (entries) =>
      replaceById(entries, entryId, (entry) => patch(entry, { ...changes, id: entry.id })),
    )
  })
}

export function removeEntry(cv: CV, sectionId: string, entryId: string): CV {
  return mapEntries(cv, sectionId, (entries) => removeById(entries, entryId))
}

export function moveEntry(cv: CV, sectionId: string, entryId: string, toIndex: number): CV {
  return mapEntries(cv, sectionId, (entries) => moveById(entries, entryId, toIndex))
}

/** Inserts a copy (with new ids) directly after the entry. */
export function duplicateEntry(cv: CV, newId: IdFactory, sectionId: string, entryId: string): CV {
  return mapEntries(cv, sectionId, (entries) =>
    duplicateById(entries, entryId, (entry) => cloneWithNewIds(entry, newId)),
  )
}

/**
 * Puts an entry back at index, for example to undo a delete: give the entry
 * that was removed from this section. Nothing changes when the section has no
 * entry list or already has an entry with this id.
 */
export function insertEntry(cv: CV, sectionId: string, entry: WithId, index: number): CV {
  return mapEntries(cv, sectionId, (entries) => insertAt(entries, entry, index))
}
