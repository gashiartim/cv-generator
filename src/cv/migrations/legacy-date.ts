import type { V3Date, V3EndDate } from '~/cv/migrations/v3-shape'

/** Parsing of the free-text dates of the old `localStorage` data (versions 1 and 2). */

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

function toDate(year: number, month: number | null): V3Date | null {
  if (!Number.isInteger(year) || year < 1000 || year > 9999) return null
  if (month !== null && (!Number.isInteger(month) || month < 1 || month > 12)) return null
  return { kind: 'date', year, month }
}

type DatePattern = { pattern: RegExp; read: (match: RegExpMatchArray) => V3Date | null }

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

/** Parses a free-text date when possible, and keeps it as text when not. Empty text gives null. */
export function parseLegacyDate(value: string): V3Date | null {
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

/** Like parseLegacyDate. "Present" and similar words give the present end date. */
export function parseLegacyEndDate(value: string): V3EndDate | null {
  if (PRESENT_WORDS.includes(value.trim().toLowerCase())) return { kind: 'present' }
  return parseLegacyDate(value)
}
