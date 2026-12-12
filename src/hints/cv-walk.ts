import { toPlainText, type Bullet, type CV, type CVDate, type EndDate, type Section } from '~/cv'

/** The sections that show in the PDF. A hidden section is not part of the CV that the user sends. */
export function visibleSections(cv: CV): Section[] {
  return cv.sections.filter((section) => section.visible)
}

type AnyEntry = { id: string }

/** An entry as the hint rules read it: the parts of an entry that some section types have. */
export type EntryView = AnyEntry & {
  startDate?: CVDate | null
  endDate?: EndDate | null
  bullets?: Bullet[]
}

/** The entries of a section, or none for a section with no entry list (Summary). */
export function entriesOf(section: Section): EntryView[] {
  const content: unknown = section.content
  if (typeof content !== 'object' || content === null || !('entries' in content)) return []
  return Array.isArray(content.entries) ? (content.entries as EntryView[]) : []
}

export type SectionEntry = { section: Section; entry: EntryView; index: number }

/** Each entry of each visible section, in CV order. */
export function visibleEntries(cv: CV): SectionEntry[] {
  return visibleSections(cv).flatMap((section) =>
    entriesOf(section).map((entry, index) => ({ section, entry, index })),
  )
}

export function wordCount(text: string): number {
  return text.split(/\s+/).filter((word) => word !== '').length
}

export function bulletText(bullet: Bullet): string {
  return toPlainText(bullet.text).trim()
}
