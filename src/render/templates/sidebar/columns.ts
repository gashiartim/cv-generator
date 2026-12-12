import type { Section, SectionType } from '~/cv'

export type Column = 'sidebar' | 'main'

/**
 * Which column shows each section type. This is data: a section type that is
 * not named here (for example a new type) goes to the main column, so it
 * always renders.
 */
export const SECTION_COLUMNS: Partial<Readonly<Record<SectionType, Column>>> = {
  skills: 'sidebar',
  languages: 'sidebar',
}

export const DEFAULT_COLUMN: Column = 'main'

export function columnOf(section: Pick<Section, 'type'>): Column {
  return SECTION_COLUMNS[section.type] ?? DEFAULT_COLUMN
}

/** The sections of each column, each in CV order. */
export function splitColumns(sections: readonly Section[]): Record<Column, Section[]> {
  const columns: Record<Column, Section[]> = { sidebar: [], main: [] }
  for (const section of sections) columns[columnOf(section)].push(section)
  return columns
}
