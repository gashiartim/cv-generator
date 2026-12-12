import type { SectionType } from '~/cv'
import { certificationsEditor } from '~/editor/sections/certifications/certifications-editor'
import { educationEditor } from '~/editor/sections/education/education-editor'
import { customEditor } from '~/editor/sections/custom/custom-editor'
import { experienceEditor } from '~/editor/sections/experience/experience-editor'
import { projectsEditor } from '~/editor/sections/projects/projects-editor'
import { publicationsEditor } from '~/editor/sections/publications/publications-editor'
import type { AnySectionEditor, SectionEditor } from '~/editor/sections/section-editor'
import { languagesEditor } from '~/editor/sections/languages/languages-editor'
import { skillsEditor } from '~/editor/sections/skills/skills-editor'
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
  educationEditor,
  projectsEditor,
  certificationsEditor,
  publicationsEditor,
  skillsEditor,
  languagesEditor,
  customEditor,
]

const editorsByType = new Map<SectionType, AnySectionEditor>(sectionEditors.map((editor) => [editor.type, editor]))

/** The editor of the section type, or undefined when the type has no editor yet. */
export function findSectionEditor<Type extends SectionType>(type: Type): SectionEditor<Type> | undefined {
  // The map key is the editor's own type, so the editor fits the type.
  return editorsByType.get(type) as SectionEditor<Type> | undefined
}
