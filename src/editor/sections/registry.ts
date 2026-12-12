import type { SectionType } from '~/cv'
import { experienceEditor } from '~/editor/sections/experience/experience-editor'
import type { AnySectionEditor, SectionEditor } from '~/editor/sections/section-editor'
import { summaryEditor } from '~/editor/sections/summary/summary-editor'

/**
 * The section editors, one per section type. To add the form of a section
 * type, write its module in `sections/<type>/` and add it to this list. A
 * section type with no editor here is still listed in the editor, shown in
 * the Preview and kept on save (see `SectionWithoutEditor`).
 */
export const sectionEditors: readonly AnySectionEditor[] = [
  summaryEditor,
  experienceEditor,
]

const editorsByType = new Map<SectionType, AnySectionEditor>(sectionEditors.map((editor) => [editor.type, editor]))

/** The editor of the section type, or undefined when the type has no editor yet. */
export function findSectionEditor<Type extends SectionType>(type: Type): SectionEditor<Type> | undefined {
  // The map key is the editor's own type, so the editor fits the type.
  return editorsByType.get(type) as SectionEditor<Type> | undefined
}
