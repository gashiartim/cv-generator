import { getSectionDefinition, type SectionType } from '~/cv'

/** The title that a section of this type has when the user does not rename it. */
export function defaultSectionTitle(type: SectionType): string {
  return getSectionDefinition(type)?.defaultTitle ?? ''
}

/** The title to keep: the draft without outer spaces, or the default title when the draft is empty. */
export function titleOrDefault(type: SectionType, draft: string): string {
  const title = draft.trim()
  return title === '' ? defaultSectionTitle(type) : title
}
