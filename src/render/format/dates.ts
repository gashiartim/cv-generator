import type { CVDate, EndDate } from '~/cv'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const RANGE_SEPARATOR = ' – '

/** "Mar 2021", "2021", or the kept text of an old date. */
export function formatDate(date: EndDate): string {
  if (date.kind === 'present') return 'Present'
  if (date.kind === 'text') return date.text.trim()
  const month = date.month === null ? undefined : MONTHS[date.month - 1]
  return month ? `${month} ${date.year}` : String(date.year)
}

/** "Mar 2021 – Present". Leaves out a missing side. Empty when both are missing. */
export function formatDateRange(start: CVDate | null, end: EndDate | null): string {
  return [start, end]
    .map((date) => (date ? formatDate(date) : ''))
    .filter((text) => text !== '')
    .join(RANGE_SEPARATOR)
}
