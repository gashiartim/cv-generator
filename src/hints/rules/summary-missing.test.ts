import { describe, expect, it } from 'vitest'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { summaryMissingRule } from '~/hints/rules/summary-missing'
import { blank, hide, withSummary } from '~/hints/testing/cv-builders'
import { removeSection, renameSection } from '~/cv'

const facts = { pageCount: 1 }

describe('summaryMissingRule', () => {
  it.each([
    { name: 'empty summary', cv: () => blank(), hints: 1 },
    { name: 'summary of spaces', cv: () => withSummary(blank(), '   '), hints: 1 },
    { name: 'summary with text', cv: () => withSummary(blank(), 'Engineer.'), hints: 0 },
    { name: 'hidden empty summary', cv: () => hide(blank(), 'summary'), hints: 0 },
    {
      name: 'no summary section',
      cv: () => {
        const cv = blank()
        return removeSection(cv, sectionOfType(cv, 'summary').id)
      },
      hints: 0,
    },
  ])('$name gives $hints hint(s)', ({ cv, hints }) => {
    expect(summaryMissingRule.check(cv(), facts)).toHaveLength(hints)
  })

  it('points to the section and uses its title', () => {
    const cv = blank()
    const summary = sectionOfType(cv, 'summary')
    const renamed = renameSection(cv, summary.id, 'Profile')
    const [hint] = summaryMissingRule.check(renamed, facts)
    expect(hint).toMatchObject({
      id: `summary-missing:${summary.id}`,
      target: { scope: 'section', sectionId: summary.id, label: 'Profile' },
    })
    expect(hint?.message).toContain('Profile')
  })
})
