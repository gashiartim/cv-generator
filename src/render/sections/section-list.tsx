import { View } from '@react-pdf/renderer'
import { Fragment } from 'react'
import type { Section } from '~/cv'
import { keepTogetherFor } from '~/render/sections/keep-together'
import { SectionBody, sectionsToShow } from '~/render/sections/registry'
import type { EntryHeaderProps, SectionParts } from '~/render/template'
import type { Theme } from '~/render/theme/theme'

type SectionListProps = {
  /** In CV order. Hidden sections and sections with no content are left out. */
  sections: readonly Section[]
  parts: SectionParts
  theme: Theme
}

/** The entry heading of the template, kept on one page with the first lines below it. */
function keepEntryHeaderWithContent(parts: SectionParts, presenceAhead: number): SectionParts {
  const { EntryHeader } = parts
  function KeptEntryHeader(props: EntryHeaderProps) {
    return (
      <View wrap={false} minPresenceAhead={presenceAhead}>
        <EntryHeader {...props} />
      </View>
    )
  }
  return { ...parts, EntryHeader: KeptEntryHeader }
}

/**
 * The sections of a CV with the page-break rules of all templates: a section
 * title is never the last thing on a page and stays with the start of its first
 * entry; an entry heading stays with the first lines of its content; long
 * sections still continue on the next page.
 *
 * All titles, headings and text blocks are siblings in the parent of this list
 * (a page or a column): react-pdf applies `minPresenceAhead` only to the
 * following siblings, and not to the first child of a parent.
 */
export function SectionList({ sections, parts, theme }: SectionListProps) {
  const keep = keepTogetherFor(theme)
  const keptParts = keepEntryHeaderWithContent(parts, keep.afterEntryHeader)
  const { SectionTitle } = parts
  return sectionsToShow(sections).map((section) => (
    <Fragment key={section.id}>
      <View wrap={false} minPresenceAhead={keep.afterSectionTitle}>
        <SectionTitle>{section.title.trim()}</SectionTitle>
      </View>
      <SectionBody section={section} parts={keptParts} />
    </Fragment>
  ))
}
