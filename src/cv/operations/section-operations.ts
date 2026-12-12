import type { CV } from '~/cv/model/cv'
import type { IdFactory } from '~/cv/model/id'
import { cloneWithNewIds } from '~/cv/operations/clone-with-new-ids'
import { append, duplicateById, insertAt, moveById, removeById } from '~/cv/operations/list'
import { patch } from '~/cv/operations/patch'
import { mapSection, mapSections } from '~/cv/operations/section-access'
import { createSection } from '~/cv/sections/create-section'
import type { Section, SectionType } from '~/cv/sections/registry'

/** Adds a new section at the end. The title defaults to the title of the type. */
export function addSection(cv: CV, newId: IdFactory, type: SectionType, title?: string): CV {
  return mapSections(cv, (sections) => append(sections, createSection(type, newId, title)))
}

export function removeSection(cv: CV, sectionId: string): CV {
  return mapSections(cv, (sections) => removeById(sections, sectionId))
}

export function moveSection(cv: CV, sectionId: string, toIndex: number): CV {
  return mapSections(cv, (sections) => moveById(sections, sectionId, toIndex))
}

export function renameSection(cv: CV, sectionId: string, title: string): CV {
  return mapSection(cv, sectionId, (section) => patch<Section>(section, { title }))
}

/** Shows or hides a section. Its content stays. */
export function setSectionVisible(cv: CV, sectionId: string, visible: boolean): CV {
  return mapSection(cv, sectionId, (section) => patch<Section>(section, { visible }))
}

/** Inserts a copy (with new ids) directly after the section. */
export function duplicateSection(cv: CV, newId: IdFactory, sectionId: string): CV {
  return mapSections(cv, (sections) => duplicateById(sections, sectionId, (section) => cloneWithNewIds(section, newId)))
}

/** Puts a section back at index, for example to undo a delete. */
export function insertSection(cv: CV, section: Section, index: number): CV {
  return mapSections(cv, (sections) => insertAt(sections, section, index))
}
