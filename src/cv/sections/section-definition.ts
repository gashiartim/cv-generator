import { field, readList } from '~/cv/read/guards'

export type WithId = { id: string }

/** What the model must know about one section type. One module per type implements it. */
export interface SectionDefinition<Type extends string, Content> {
  readonly type: Type
  /** The default section title. The user can rename it. */
  readonly defaultTitle: string
  createContent(): Content
  /** Reads stored content of unknown shape. Never throws. */
  readContent(raw: unknown): Content
}

export type EntryListContent<Entry extends WithId> = { entries: Entry[] }

/** A section type whose content is an ordered list of entries. */
export interface EntryListSectionDefinition<
  Type extends string,
  Entry extends WithId,
  Content extends EntryListContent<Entry> = EntryListContent<Entry>,
> extends SectionDefinition<Type, Content> {
  createEntry(): Entry
}

type EntryListSpec<Type extends string, Entry extends WithId> = {
  type: Type
  defaultTitle: string
  createEntry(): Entry
  /** Reads one stored entry of unknown shape. Returns null when it is not an entry. */
  readEntry(raw: unknown): Entry | null
}

export function defineEntryListSection<Type extends string, Entry extends WithId>(
  spec: EntryListSpec<Type, Entry>,
): EntryListSectionDefinition<Type, Entry> {
  return {
    type: spec.type,
    defaultTitle: spec.defaultTitle,
    createEntry: spec.createEntry,
    createContent: () => ({ entries: [] }),
    readContent: (raw) => ({ entries: readList(field(raw, 'entries'), spec.readEntry) }),
  }
}

export function hasEntryFactory(
  definition: SectionDefinition<string, unknown>,
): definition is EntryListSectionDefinition<string, WithId> {
  return 'createEntry' in definition && typeof definition.createEntry === 'function'
}
