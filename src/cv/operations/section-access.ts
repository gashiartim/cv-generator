import type { CV } from '~/cv/model/cv'
import { replaceById } from '~/cv/operations/list'
import type { Section, SectionContentOf, SectionType } from '~/cv/sections/registry'

export function mapSections(cv: CV, update: (sections: Section[]) => Section[]): CV {
  const sections = update(cv.sections)
  return sections === cv.sections ? cv : { ...cv, sections }
}

export function mapSection(cv: CV, sectionId: string, update: (section: Section) => Section): CV {
  return mapSections(cv, (sections) => replaceById(sections, sectionId, update))
}

/**
 * Changes the content of one section. Nothing changes when the section does
 * not exist or has a different type.
 */
export function updateSectionContent<Type extends SectionType>(
  cv: CV,
  sectionId: string,
  type: Type,
  update: (content: SectionContentOf<Type>) => SectionContentOf<Type>,
): CV {
  return mapSection(cv, sectionId, (section) => {
    if (section.type !== type) return section
    const current = section.content as SectionContentOf<Type>
    const content = update(current)
    return content === current ? section : ({ ...section, content } as Section)
  })
}
