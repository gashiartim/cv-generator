import type { ComponentType } from 'react'
import { AddSectionPanel } from '~/editor/sections/add/AddSectionPanel'
import { ContactDetailsPanel } from '~/editor/contact/ContactDetailsPanel'
import { DesignPanel } from '~/editor/design/DesignPanel'
import { HintCount } from '~/editor/hints/hint-count'
import { HintsPanel } from '~/editor/hints/HintsPanel'
import { Outline } from '~/editor/outline/Outline'
import { SectionList } from '~/editor/sections/SectionList'

/** One tab of the form: its label, an optional count next to the label, and its parts from top to bottom. */
export type FormTab = {
  id: string
  label: string
  Count?: ComponentType
  panels: readonly ComponentType[]
}

/**
 * The tabs of the form, in the words of GLOSSARY.md. The first tab is open
 * at the start. To add a part, write its component and add it to a tab; to
 * add a tab, add it here.
 */
export const formTabs: readonly FormTab[] = [
  { id: 'content', label: 'Content', panels: [Outline, ContactDetailsPanel, SectionList, AddSectionPanel] },
  { id: 'style', label: 'Template and style', panels: [DesignPanel] },
  { id: 'hints', label: 'Hints', Count: HintCount, panels: [HintsPanel] },
]
