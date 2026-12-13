import type { ComponentType } from 'react'
import type { SectionContentOf, SectionType } from '~/cv'
import type { SectionParts } from '~/render/template'

export type SectionBodyProps<Type extends SectionType, Parts extends keyof SectionParts = keyof SectionParts> = {
  content: SectionContentOf<Type>
  parts: Pick<SectionParts, Parts>
}

/** How the content of one section type becomes PDF elements. One module per type implements it. */
export interface SectionRenderer<Type extends SectionType> {
  /** False when the section has nothing to show: the template then leaves out the section and its title. */
  hasContent(content: SectionContentOf<Type>): boolean
  Body: ComponentType<SectionBodyProps<Type>>
}

/** One renderer for each section type. A mapped type: a new section type fails the type check until it has a renderer. */
export type SectionRenderers = { readonly [Type in SectionType]: SectionRenderer<Type> }
