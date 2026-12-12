import type { EntryView } from '~/hints/cv-walk'

type Labelled = EntryView & { role?: string; company?: string; title?: string }

/**
 * A short name of an entry for a message and a link, for example
 * "Engineer, Acme". Falls back to "Entry 2" for an entry with no text yet.
 * The parts are those that the section editors show in the entry title.
 */
export function entryLabel(entry: EntryView, index: number): string {
  const { role, company, title } = entry as Labelled
  const parts = [role, company, title].map((part) => part?.trim() ?? '').filter((part) => part !== '')
  return parts.length > 0 ? parts.join(', ') : `Entry ${index + 1}`
}
