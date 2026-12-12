import { useCallback, useMemo } from 'react'
import {
  addSection,
  insertSection,
  moveSection,
  removeSection,
  renameSection,
  setSectionVisible,
  type SectionType,
} from '~/cv'
import { titleOrDefault } from '~/editor/sections/section-title'
import { removeItem, type Removal } from '~/editor/removal/remove-item'
import { useEditCV } from '~/editor/state/editor-store-context'

export type SectionListActions = {
  remove(sectionId: string): Removal | null
  move(sectionId: string, toIndex: number): void
}

/** The editor actions on the list of sections. */
export function useSectionListActions(): SectionListActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      remove: (sectionId) =>
        removeItem(edit, sectionId, {
          noun: 'Section',
          listOf: (cv) => cv.sections,
          remove: (cv) => removeSection(cv, sectionId),
          restore: (section, index) => (cv) => insertSection(cv, section, index),
        }),
      move: (sectionId, toIndex) => void edit((cv) => moveSection(cv, sectionId, toIndex)),
    }),
    [edit],
  )
}

export type SectionActions = {
  /** Renames the section. An empty title (or only spaces) gives the default title of its type. */
  rename(title: string): void
  setVisible(visible: boolean): void
}

/** The editor actions on one section: its title and its visibility in the PDF. */
export function useSectionActions(sectionId: string): SectionActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      rename: (title) =>
        void edit((cv) => {
          const section = cv.sections.find((item) => item.id === sectionId)
          return section ? renameSection(cv, sectionId, titleOrDefault(section.type, title)) : cv
        }),
      setVisible: (visible) => void edit((cv) => setSectionVisible(cv, sectionId, visible)),
    }),
    [edit, sectionId],
  )
}

/** Adds a section of the type at the end and returns its id. An empty title gives the default title. */
export function useAddSection(): (type: SectionType, title?: string) => string | undefined {
  const edit = useEditCV()
  return useCallback(
    (type, title) => edit((cv, newId) => addSection(cv, newId, type, titleOrDefault(type, title ?? ''))).createdIds[0],
    [edit],
  )
}
