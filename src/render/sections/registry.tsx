import type { ComponentType } from 'react'
import type { Section } from '~/cv'
import { certificationsRenderer } from '~/render/sections/certifications'
import { customRenderer } from '~/render/sections/custom'
import { educationRenderer } from '~/render/sections/education'
import { experienceRenderer } from '~/render/sections/experience'
import { languagesRenderer } from '~/render/sections/languages'
import { projectsRenderer } from '~/render/sections/projects'
import { publicationsRenderer } from '~/render/sections/publications'
import type { SectionRenderers } from '~/render/sections/section-renderer'
import { skillsRenderer } from '~/render/sections/skills'
import { summaryRenderer } from '~/render/sections/summary'
import type { SectionParts } from '~/render/template'

/**
 * The renderer of each section type. To add a section type: write
 * `sections/<type>.tsx` and add it here. Templates need no change.
 */
export const sectionRenderers: SectionRenderers = {
  summary: summaryRenderer,
  experience: experienceRenderer,
  education: educationRenderer,
  skills: skillsRenderer,
  projects: projectsRenderer,
  languages: languagesRenderer,
  certifications: certificationsRenderer,
  publications: publicationsRenderer,
  custom: customRenderer,
}

/** The renderer of one section, seen through the Section union. */
type AnySectionRenderer = {
  hasContent(content: Section['content']): boolean
  Body: ComponentType<{ content: Section['content']; parts: SectionParts }>
}

function rendererOf(section: Section): AnySectionRenderer {
  // The mapped type SectionRenderers pairs each type with its renderer, so this cast is safe.
  return sectionRenderers[section.type] as unknown as AnySectionRenderer
}

/** The sections that a template shows, in CV order: visible and with content. */
export function sectionsToShow(sections: readonly Section[]): Section[] {
  return sections.filter((section) => section.visible && rendererOf(section).hasContent(section.content))
}

/** The content of one section, drawn with the parts of the template. */
export function SectionBody({ section, parts }: { section: Section; parts: SectionParts }) {
  const { Body } = rendererOf(section)
  return <Body content={section.content} parts={parts} />
}
