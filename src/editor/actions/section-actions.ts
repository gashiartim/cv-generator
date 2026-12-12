import { useMemo } from 'react'
import { insertSection, moveSection, removeSection } from '~/cv'
import { removeItem, type Removal } from '~/editor/removal/remove-item'
import { useEditCV } from '~/editor/state/editor-store-context'

export type SectionListActions = {
  remove(sectionId: string): Removal | null
  move(sectionId: string, toIndex: number): void
}

/** The editor actions on the list of sections. The buttons that use them come with #10. */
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
