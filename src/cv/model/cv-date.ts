/**
 * A date is a year with an optional month (1-12). Old saved data can have
 * free text that is not a date; the migration keeps it as text so that no
 * content is lost.
 */
export type MonthYearDate = { kind: 'date'; year: number; month: number | null }
export type TextDate = { kind: 'text'; text: string }
export type PresentDate = { kind: 'present' }

export type CVDate = MonthYearDate | TextDate
export type EndDate = CVDate | PresentDate

export const PRESENT: PresentDate = { kind: 'present' }

export function isValidYear(year: unknown): year is number {
  return typeof year === 'number' && Number.isInteger(year) && year >= 1000 && year <= 9999
}

export function isValidMonth(month: unknown): month is number {
  return typeof month === 'number' && Number.isInteger(month) && month >= 1 && month <= 12
}

export function monthYear(year: number, month: number | null = null): MonthYearDate {
  return { kind: 'date', year, month }
}
