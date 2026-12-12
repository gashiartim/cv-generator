import type { LocalCalendar } from '~/session-ports/ports'

/**
 * The calendar of a time zone (the zone of the system when none is given),
 * with `Intl`: the local date of a time, as the user reads it on their clock.
 */
export function createLocalCalendar(timeZone?: string): LocalCalendar {
  const format = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
  return {
    localDate(timestamp) {
      const instant = new Date(timestamp)
      // Not a time: keep the date part of the text (the UTC date of an ISO timestamp).
      if (Number.isNaN(instant.getTime())) return timestamp.slice(0, 10)
      const part = (type: Intl.DateTimeFormatPartTypes) => format.formatToParts(instant).find((item) => item.type === type)?.value
      return `${part('year')}-${part('month')}-${part('day')}`
    },
  }
}
