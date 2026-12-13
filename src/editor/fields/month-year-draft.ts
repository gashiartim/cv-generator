import { isValidMonth, isValidYear, monthYear, type CVDate } from '~/cv'

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

/** What the user has typed or selected: the month as "1".."12" or "", the year as typed. */
export type MonthYearDraft = { month: string; year: string }

export type DraftResult =
  | { kind: 'date'; date: CVDate }
  /** No month and no year. */
  | { kind: 'empty' }
  /** Something is typed, but it is not a date yet (for example the year "20"). */
  | { kind: 'incomplete' }

export function draftFromDate(date: CVDate | null): MonthYearDraft {
  if (!date || date.kind !== 'date') return { month: '', year: '' }
  return { month: date.month === null ? '' : String(date.month), year: String(date.year) }
}

/** The date of a draft. The month is optional; the year must have four digits. */
export function dateFromDraft({ month, year }: MonthYearDraft): DraftResult {
  const yearText = year.trim()
  if (yearText === '' && month === '') return { kind: 'empty' }
  if (!/^\d{4}$/.test(yearText)) return { kind: 'incomplete' }
  const yearNumber = Number(yearText)
  const monthNumber = month === '' ? null : Number(month)
  if (!isValidYear(yearNumber) || (monthNumber !== null && !isValidMonth(monthNumber))) return { kind: 'incomplete' }
  return { kind: 'date', date: monthYear(yearNumber, monthNumber) }
}

export function sameDate(a: CVDate | null, b: CVDate | null): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}
