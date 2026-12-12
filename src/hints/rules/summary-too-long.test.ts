import { describe, expect, it } from 'vitest'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { SUMMARY_MAX_WORDS, summaryTooLongRule } from '~/hints/rules/summary-too-long'
import { blank, hide, withSummary } from '~/hints/testing/cv-builders'

const facts = { pageCount: 1 }
const words = (count: number) => Array.from({ length: count }, (_, index) => `w${index}`).join(' ')

describe('summaryTooLongRule', () => {
  it.each([
    { name: 'no text', text: '', hints: 0 },
    { name: 'exactly 80 words', text: words(SUMMARY_MAX_WORDS), hints: 0 },
    { name: '81 words', text: words(SUMMARY_MAX_WORDS + 1), hints: 1 },
    { name: '81 words with line breaks and extra spaces', text: words(81).replaceAll(' ', ' \n  '), hints: 1 },
    { name: '80 words with extra spaces', text: ` ${words(80).replaceAll(' ', '   ')} `, hints: 0 },
  ])('$name gives $hints hint(s)', ({ text, hints }) => {
    expect(summaryTooLongRule.check(withSummary(blank(), text), facts)).toHaveLength(hints)
  })

  it('does not check a hidden summary', () => {
    expect(summaryTooLongRule.check(hide(withSummary(blank(), words(200)), 'summary'), facts)).toEqual([])
  })

  it('names the word count and points to the section', () => {
    const cv = withSummary(blank(), words(90))
    const [hint] = summaryTooLongRule.check(cv, facts)
    expect(hint?.message).toContain('90 words')
    expect(hint?.target).toMatchObject({ scope: 'section', sectionId: sectionOfType(cv, 'summary').id })
  })
})
