/**
 * A date is a year with an optional month (1-12). Old saved data can have
 * free text that is not a date; it is kept as text so that no content is lost.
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

const MONTH_NAMES = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
]

function monthFromName(name: string): number | null {
  const lower = name.toLowerCase()
  if (lower.length < 3) return null
  const index = MONTH_NAMES.findIndex((month) => month.startsWith(lower) || lower.startsWith(month))
  return index === -1 ? null : index + 1
}

function toDate(year: number, month: number | null): MonthYearDate | null {
  if (!isValidYear(year)) return null
  if (month !== null && !isValidMonth(month)) return null
  return monthYear(year, month)
}

type DatePattern = { pattern: RegExp; read: (match: RegExpMatchArray) => MonthYearDate | null }

const DATE_PATTERNS: DatePattern[] = [
  { pattern: /^(\d{4})$/, read: (m) => toDate(Number(m[1]), null) },
  { pattern: /^(\d{4})[-/.](\d{1,2})(?:[-/.]\d{1,2})?$/, read: (m) => toDate(Number(m[1]), Number(m[2])) },
  { pattern: /^(\d{1,2})[-/.](\d{4})$/, read: (m) => toDate(Number(m[2]), Number(m[1])) },
  {
    pattern: /^([a-z]+)\.?,?\s+(\d{4})$/i,
    read: (m) => {
      const month = monthFromName(m[1] ?? '')
      return month === null ? null : toDate(Number(m[2]), month)
    },
  },
]

/** Reads a free-text date from old saved data. */
export function parseLegacyDate(value: string): CVDate | null {
  const text = value.trim()
  if (text === '') return null
  for (const { pattern, read } of DATE_PATTERNS) {
    const match = text.match(pattern)
    const date = match ? read(match) : null
    if (date) return date
  }
  return { kind: 'text', text }
}

const PRESENT_WORDS = ['present', 'current', 'now', 'today', 'ongoing']

/** Reads a free-text end date from old saved data. "Present" and similar words become PRESENT. */
export function parseLegacyEndDate(value: string): EndDate | null {
  if (PRESENT_WORDS.includes(value.trim().toLowerCase())) return PRESENT
  return parseLegacyDate(value)
}
