import type { IdFactory } from '~/cv/model/id'
import { field, isRecord, readBoolean, readId, readList, readOneOf, readString } from '~/cv/read/guards'
import type { EntryListSectionDefinition } from '~/cv/sections/section-definition'

export const LANGUAGE_LEVELS = ['native', 'fluent', 'advanced', 'intermediate', 'basic'] as const
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number]

export const LANGUAGE_LEVEL_LABELS: Record<LanguageLevel, string> = {
  native: 'Native',
  fluent: 'Fluent',
  advanced: 'Advanced',
  intermediate: 'Intermediate',
  basic: 'Basic',
}

/** The CEFR code that a template shows when the section selects the CEFR display. */
export const LANGUAGE_LEVEL_CEFR: Record<LanguageLevel, string> = {
  native: 'C2',
  fluent: 'C1',
  advanced: 'B2',
  intermediate: 'B1',
  basic: 'A2',
}

export type LanguageEntry = {
  id: string
  name: string
  level: LanguageLevel
}

export type LanguagesContent = {
  entries: LanguageEntry[]
  /** When true, templates show the CEFR code in place of the level name. */
  showCefr: boolean
}

function readLanguageEntry(raw: unknown, newId: IdFactory): LanguageEntry | null {
  if (!isRecord(raw)) return null
  return {
    id: readId(raw.id, newId),
    name: readString(raw.name),
    level: readOneOf(raw.level, LANGUAGE_LEVELS, 'intermediate'),
  }
}

export const languagesSection: EntryListSectionDefinition<'languages', LanguageEntry, LanguagesContent> = {
  type: 'languages',
  defaultTitle: 'Languages',
  createEntry: (newId) => ({ id: newId(), name: '', level: 'intermediate' }),
  createContent: () => ({ entries: [], showCefr: false }),
  readContent: (raw, newId) => ({
    entries: readList(field(raw, 'entries'), (entry) => readLanguageEntry(entry, newId)),
    showCefr: readBoolean(field(raw, 'showCefr'), false),
  }),
}
