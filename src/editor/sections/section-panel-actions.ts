import type { ComponentType } from 'react'
import type { Section } from '~/cv'

export type SectionPanelActionProps = {
  section: Section
  /** The position of the section in the CV, from 0. */
  index: number
  count: number
}

/**
 * Controls in the header of each section panel, in this order (for example
 * show / hide, move up / down, rename, delete of a section). To add a
 * control, write its component and add it to this list.
 */
export const sectionPanelActions: readonly ComponentType<SectionPanelActionProps>[] = []
