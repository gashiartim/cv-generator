import type { Theme } from '~/render/theme/theme'

/**
 * How much content (in points) must follow an element on the same page.
 * react-pdf (`minPresenceAhead`) moves the element to the next page when less
 * fits. The rule works only between siblings, and only when the element is not
 * the first child of its parent: so `SectionList` renders a flat flow.
 */
export type KeepTogether = {
  /** A section title stays with its first entry heading and the first lines below it. */
  afterSectionTitle: number
  /** An entry heading stays with the first lines of its content. */
  afterEntryHeader: number
}

/** The lines of body text that must follow a heading. */
const LINES_AFTER_HEADING = 2

export function keepTogetherFor({ fontSizes, spacing }: Theme): KeepTogether {
  const bodyLine = fontSizes.body * spacing.lineHeight
  const afterEntryHeader = LINES_AFTER_HEADING * bodyLine
  // An entry heading: its top margin, the title line, and one line for the subtitle.
  const entryHeader = spacing.entry + fontSizes.entryTitle * spacing.lineHeight + bodyLine
  return {
    afterSectionTitle: Math.ceil(entryHeader + afterEntryHeader),
    afterEntryHeader: Math.ceil(afterEntryHeader),
  }
}
