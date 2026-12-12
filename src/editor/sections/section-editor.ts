import type { ComponentType } from 'react'
import type { SectionOf, SectionType } from '~/cv'

export type SectionEditorProps<Type extends SectionType> = {
  /** The section to edit. It changes reference only when the section changes. */
  section: SectionOf<Type>
}

/** The form of one section type. One module per type implements it. */
export type SectionEditor<Type extends SectionType> = {
  readonly type: Type
  readonly Editor: ComponentType<SectionEditorProps<Type>>
}

/** An editor of any one section type (the union of all `SectionEditor<Type>`). */
export type AnySectionEditor = { [Type in SectionType]: SectionEditor<Type> }[SectionType]

export function defineSectionEditor<Type extends SectionType>(
  type: Type,
  Editor: ComponentType<SectionEditorProps<Type>>,
): SectionEditor<Type> {
  return { type, Editor }
}
