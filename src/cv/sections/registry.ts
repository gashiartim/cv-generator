import { certificationsSection } from '~/cv/sections/certifications'
import { customSection } from '~/cv/sections/custom'
import { educationSection } from '~/cv/sections/education'
import { experienceSection } from '~/cv/sections/experience'
import { languagesSection } from '~/cv/sections/languages'
import { projectsSection } from '~/cv/sections/projects'
import { publicationsSection } from '~/cv/sections/publications'
import type { SectionDefinition } from '~/cv/sections/section-definition'
import { skillsSection } from '~/cv/sections/skills'
import { summarySection } from '~/cv/sections/summary'

/**
 * The one list of section types. To add a type, write its module and add its
 * definition here. The Section union and all generic operations follow from it.
 */
export const sectionDefinitions = [
  summarySection,
  experienceSection,
  educationSection,
  skillsSection,
  projectsSection,
  languagesSection,
  certificationsSection,
  publicationsSection,
  customSection,
] as const

type AnySectionDefinition = (typeof sectionDefinitions)[number]

export type SectionType = AnySectionDefinition['type']

type ContentOf<Definition> = Definition extends SectionDefinition<string, infer Content> ? Content : never

export type Section = {
  [Definition in AnySectionDefinition as Definition['type']]: {
    id: string
    type: Definition['type']
    title: string
    visible: boolean
    content: ContentOf<Definition>
  }
}[SectionType]

export type SectionOf<Type extends SectionType> = Extract<Section, { type: Type }>

export type SectionContentOf<Type extends SectionType> = SectionOf<Type>['content']

export const SECTION_TYPES: readonly SectionType[] = sectionDefinitions.map((definition) => definition.type)

const definitionsByType = new Map<string, AnySectionDefinition>(
  sectionDefinitions.map((definition) => [definition.type, definition]),
)

export function getSectionDefinition(type: string): AnySectionDefinition | undefined {
  return definitionsByType.get(type)
}

export function isSectionType(value: unknown): value is SectionType {
  return typeof value === 'string' && definitionsByType.has(value)
}
