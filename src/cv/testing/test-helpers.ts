import { createCV, createId, type CV, type IdFactory, type Section, type SectionType } from '~/cv'

export const NOW = '2026-01-15T10:00:00.000Z'
export const LATER = '2026-02-01T08:30:00.000Z'

/** Freezes a value deeply, so a test fails when a function changes its input. */
export function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    for (const child of Object.values(value)) deepFreeze(child)
    Object.freeze(value)
  }
  return value
}

/** A deterministic id factory: id-1, id-2, ... */
export function sequentialIds(prefix = 'id'): IdFactory {
  let next = 0
  return () => `${prefix}-${++next}`
}

/** The contexts that read or migrate data in tests. */
export function testContext(locale?: string) {
  return { now: NOW, locale, newId: createId }
}

export function blankCV(): CV {
  return createCV({ now: NOW, locale: 'en-GB', newId: createId })
}

export function sectionOfType(cv: CV, type: SectionType): Section {
  const section = cv.sections.find((item) => item.type === type)
  if (!section) throw new Error(`No ${type} section`)
  return section
}

export function sectionById(cv: CV, id: string): Section {
  const section = cv.sections.find((item) => item.id === id)
  if (!section) throw new Error(`No section ${id}`)
  return section
}

/** The entries of a section, for checks in tests. */
export function entriesOf(cv: CV, sectionId: string): Array<Record<string, unknown> & { id: string }> {
  const content = sectionById(cv, sectionId).content
  return 'entries' in content ? (content.entries as Array<Record<string, unknown> & { id: string }>) : []
}

/** Collects every `id` value in a value. */
export function allIds(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(allIds)
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([key, child]) =>
    key === 'id' && typeof child === 'string' ? [child] : allIds(child),
  )
}

/** A value with every `id` field removed, to compare content without ids. */
export function withoutIds(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutIds)
  if (typeof value !== 'object' || value === null) return value
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => key !== 'id')
      .map(([key, child]) => [key, withoutIds(child)]),
  )
}
