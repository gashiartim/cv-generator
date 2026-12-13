import { describe, expect, it } from 'vitest'
import { createLocalCalendar } from '~/session-ports/local-calendar'

describe('createLocalCalendar', () => {
  // Tokyo is UTC+9: local midnight of 2026-04-02 is 2026-04-01T15:00Z.
  it.each([
    ['east of UTC (Tokyo), just before local midnight', 'Asia/Tokyo', '2026-04-01T14:59:59.999Z', '2026-04-01'],
    ['east of UTC (Tokyo), just after local midnight', 'Asia/Tokyo', '2026-04-01T15:00:00.000Z', '2026-04-02'],
    // Los Angeles is UTC-7 in April (daylight time): local midnight of 2026-04-02 is 2026-04-02T07:00Z.
    ['west of UTC (Los Angeles), just before local midnight', 'America/Los_Angeles', '2026-04-02T06:59:59.999Z', '2026-04-01'],
    ['west of UTC (Los Angeles), just after local midnight', 'America/Los_Angeles', '2026-04-02T07:00:00.000Z', '2026-04-02'],
    ['UTC', 'UTC', '2026-04-01T23:59:59.999Z', '2026-04-01'],
  ])('%s', (_name, zone, timestamp, expected) => {
    expect(createLocalCalendar(zone).localDate(timestamp)).toBe(expected)
  })

  it('keeps the date part of a text that is not a time', () => {
    expect(createLocalCalendar('UTC').localDate('2026-13-45-not-a-time')).toBe('2026-13-45')
  })
})
