import type { Section } from '~/cv'
import { CONTACT_DETAILS_ANCHOR, sectionAnchor } from '~/editor/shell/anchors'

/** One item of the Outline: the id of its part of the form, its title, and if it is hidden in the PDF. */
export type OutlineItem = {
  anchor: string
  title: string
  hidden: boolean
}

/** The Outline of a CV: the Contact details, then each Section (visible or hidden) in the CV order. */
export function outlineItems(sections: readonly Section[]): OutlineItem[] {
  return [
    { anchor: CONTACT_DETAILS_ANCHOR, title: 'Contact details', hidden: false },
    ...sections.map((section) => ({ anchor: sectionAnchor(section.id), title: section.title, hidden: !section.visible })),
  ]
}
