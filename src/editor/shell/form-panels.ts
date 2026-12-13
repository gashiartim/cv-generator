import type { ComponentType } from 'react'
import { AddSectionPanel } from '~/editor/sections/add/AddSectionPanel'
import { ContactDetailsPanel } from '~/editor/contact/ContactDetailsPanel'
import { DesignPanel } from '~/editor/design/DesignPanel'
import { HintsPanel } from '~/editor/hints/HintsPanel'
import { SectionList } from '~/editor/sections/SectionList'

/**
 * The parts of the form, from top to bottom. To add a part (for example the
 * hints, or an "Add section" control), write its component and add it here.
 */
export const formPanels: readonly ComponentType[] = [
  ContactDetailsPanel,
  SectionList,
  AddSectionPanel,
  DesignPanel,
  HintsPanel,
]
