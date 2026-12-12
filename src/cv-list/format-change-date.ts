const FORMAT: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' }

function formatter(locale: string, timeZone?: string): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat(locale, { ...FORMAT, timeZone })
  } catch {
    // An unknown locale or time zone: use the default of the browser.
    return new Intl.DateTimeFormat(undefined, FORMAT)
  }
}

/** The date and time of the last change of a CV, for the CV list (for example "13 Dec 2026, 14:05"). Empty for a bad timestamp. */
export function formatChangeDate(updatedAt: string, locale: string, timeZone?: string): string {
  const time = Date.parse(updatedAt)
  return Number.isNaN(time) ? '' : formatter(locale, timeZone).format(time)
}
