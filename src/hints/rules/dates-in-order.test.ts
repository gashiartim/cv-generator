import { describe, expect, it } from 'vitest'
import { monthYear, PRESENT, type CVDate, type EndDate } from '~/cv'
import { datesInOrderRule } from '~/hints/rules/dates-in-order'
import { blank, hide, withEntry, withSection } from '~/hints/testing/cv-builders'

const facts = { pageCount: 1 }
const text = (value: string): CVDate => ({ kind: 'text', text: value })

type Case = { name: string; start: CVDate | null; end: EndDate | null; hints: number }

const cases: Case[] = [
  { name: 'start before end', start: monthYear(2020, 1), end: monthYear(2021, 6), hints: 0 },
  { name: 'start after end (years)', start: monthYear(2022), end: monthYear(2021), hints: 1 },
  { name: 'start after end (months in one year)', start: monthYear(2021, 6), end: monthYear(2021, 3), hints: 1 },
  { name: 'same month', start: monthYear(2021, 6), end: monthYear(2021, 6), hints: 0 },
  { name: 'same year, no months', start: monthYear(2021), end: monthYear(2021), hints: 0 },
  { name: 'start with a month, end year only, same year', start: monthYear(2021, 6), end: monthYear(2021), hints: 0 },
  { name: 'start year only, end with an earlier month, same year', start: monthYear(2021), end: monthYear(2021, 3), hints: 0 },
  { name: 'end is present', start: monthYear(2030, 1), end: PRESENT, hints: 0 },
  { name: 'no end date', start: monthYear(2022), end: null, hints: 0 },
  { name: 'no start date', start: null, end: monthYear(2020), hints: 0 },
  { name: 'a date that is text', start: text('Spring 2022'), end: monthYear(2020), hints: 0 },
]

describe('datesInOrderRule', () => {
  it.each(cases)('$name gives $hints hint(s)', ({ start, end, hints }) => {
    const { cv } = withEntry(blank(), 'experience', { startDate: start, endDate: end })
    expect(datesInOrderRule.check(cv, facts)).toHaveLength(hints)
  })

  it('points to the entry', () => {
    const { cv, sectionId, entryId } = withEntry(blank(), 'experience', {
      role: 'Engineer',
      startDate: monthYear(2022),
      endDate: monthYear(2021),
    })
    const [hint] = datesInOrderRule.check(cv, facts)
    expect(hint).toMatchObject({
      id: `dates-in-order:${entryId}`,
      target: { scope: 'section', sectionId, entryId, label: 'Engineer' },
    })
  })

  it('checks every section type with a date range', () => {
    const { cv } = withEntry(withSection(blank(), 'projects'), 'projects', {
      startDate: monthYear(2022),
      endDate: monthYear(2021),
    })
    expect(datesInOrderRule.check(cv, facts)).toHaveLength(1)
  })

  it('does not check a hidden section', () => {
    const { cv } = withEntry(blank(), 'experience', { startDate: monthYear(2022), endDate: monthYear(2021) })
    expect(datesInOrderRule.check(hide(cv, 'experience'), facts)).toEqual([])
  })
})
