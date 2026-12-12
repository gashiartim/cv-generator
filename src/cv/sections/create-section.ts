import { createId } from '~/cv/model/id'
import { getSectionDefinition, type SectionOf, type SectionType } from '~/cv/sections/registry'

/** A new, visible section with empty content and the default title of its type. */
export function createSection<Type extends SectionType>(type: Type, title?: string): SectionOf<Type> {
  const definition = getSectionDefinition(type)
  if (!definition) throw new Error(`Unknown section type: ${type}`)
  return {
    id: createId(),
    type,
    title: title ?? definition.defaultTitle,
    visible: true,
    content: definition.createContent(),
  } as SectionOf<Type>
}
