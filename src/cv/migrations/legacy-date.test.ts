import { describe, expect, it } from 'vitest'
import { monthYear, PRESENT } from '~/cv'
import { parseLegacyDate, parseLegacyEndDate } from '~/cv/migrations/legacy-date'

describe('parseLegacyDate', () => {
  it.each([
    ['2020', monthYear(2020)],
    ['2020-03', monthYear(2020, 3)],
    ['2020/3', monthYear(2020, 3)],
    ['2020-03-14', monthYear(2020, 3)],
    ['03/2020', monthYear(2020, 3)],
    ['3.2020', monthYear(2020, 3)],
    ['Mar 2022', monthYear(2022, 3)],
    ['mar. 2022', monthYear(2022, 3)],
    ['September 2014', monthYear(2014, 9)],
    ['Sept 2014', monthYear(2014, 9)],
    ['  Jul 2018  ', monthYear(2018, 7)],
  ])('parses %j', (text, expected) => {
    expect(parseLegacyDate(text)).toEqual(expected)
  })

  it('returns null for empty text', () => {
    expect(parseLegacyDate('')).toBeNull()
    expect(parseLegacyDate('   ')).toBeNull()
  })

  it.each(['Summer 2019', '2020-13', '13/2020', 'Ma 2020', 'sometime', '20'])(
    'keeps %j as text when it is not a date',
    (text) => {
      expect(parseLegacyDate(text)).toEqual({ kind: 'text', text })
    },
  )
})

describe('parseLegacyEndDate', () => {
  it.each(['Present', 'present', 'Current', 'Now', ' today '])('reads %j as present', (text) => {
    expect(parseLegacyEndDate(text)).toEqual(PRESENT)
  })

  it('parses other end dates like start dates', () => {
    expect(parseLegacyEndDate('Dec 2021')).toEqual(monthYear(2021, 12))
    expect(parseLegacyEndDate('')).toBeNull()
    expect(parseLegacyEndDate('TBD')).toEqual({ kind: 'text', text: 'TBD' })
  })
})
