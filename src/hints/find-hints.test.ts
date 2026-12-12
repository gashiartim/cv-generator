import { describe, expect, it } from 'vitest'
import { monthYear } from '~/cv'
import { deepFreeze } from '~/cv/testing/test-helpers'
import type { HintRule } from '~/hints/hint-rule'
import { findHints } from '~/hints/find-hints'
import { hintRules } from '~/hints/hint-rules'
import { runHintRules } from '~/hints/run-hint-rules'
import { blank, withBullet, withEntry, withSummary } from '~/hints/testing/cv-builders'

const facts = { pageCount: 1 }

function fakeRule(id: string, hintIds: string[]): HintRule {
  return {
    id,
    check: () => hintIds.map((hintId) => ({ id: hintId, ruleId: id, message: hintId, target: { scope: 'document' as const } })),
  }
}

describe('runHintRules', () => {
  it('returns the hints of the rules in the order of the list', () => {
    const rules = [fakeRule('b', ['b1', 'b2']), fakeRule('a', ['a1']), fakeRule('c', [])]
    expect(runHintRules(rules, blank(), facts).map((hint) => hint.id)).toEqual(['b1', 'b2', 'a1'])
    expect(runHintRules([...rules].reverse(), blank(), facts).map((hint) => hint.id)).toEqual(['a1', 'b1', 'b2'])
  })

  it('returns no hints for no rules', () => {
    expect(runHintRules([], blank(), facts)).toEqual([])
  })

  it('gives each rule the CV and the facts', () => {
    const seen: unknown[] = []
    const rule: HintRule = { id: 'spy', check: (cv, given) => (seen.push(cv, given), []) }
    const cv = blank()
    runHintRules([rule], cv, { pageCount: 4 })
    expect(seen).toEqual([cv, { pageCount: 4 }])
  })
})

describe('the rule list', () => {
  it('has unique rule ids, in this order', () => {
    expect(hintRules.map((rule) => rule.id)).toEqual([
      'contact-reachable',
      'summary-missing',
      'summary-too-long',
      'experience-without-bullets',
      'bullet-too-long',
      'dates-in-order',
      'page-count',
    ])
  })
})

describe('findHints', () => {
  it('gives the contact and summary hints for a blank CV, and not the page count for one page', () => {
    expect(findHints(blank(), facts).map((hint) => hint.ruleId)).toEqual(['contact-reachable', 'summary-missing'])
  })

  it('gives no hint for a CV that follows all suggestions', () => {
    const first = withEntry(withSummary(blank(), 'Engineer.'), 'experience', {
      startDate: monthYear(2020),
      endDate: monthYear(2022),
    })
    const { cv } = withBullet(first.cv, first.sectionId, first.entryId, 'Led a team')
    const withEmail = { ...cv, contactDetails: { ...cv.contactDetails, email: 'a@b.dev' } }
    expect(findHints(withEmail, facts)).toEqual([])
  })

  it('collects the hints of all rules, with unique ids', () => {
    const entry = withEntry(withSummary(blank(), 'w '.repeat(100)), 'experience', {
      startDate: monthYear(2022),
      endDate: monthYear(2021),
    })
    const hints = findHints(entry.cv, { pageCount: 3 })
    expect(hints.map((hint) => hint.ruleId)).toEqual([
      'contact-reachable',
      'summary-too-long',
      'experience-without-bullets',
      'dates-in-order',
      'page-count',
    ])
    expect(new Set(hints.map((hint) => hint.id)).size).toBe(hints.length)
  })

  it('does not change the CV and gives the same hints for the same input', () => {
    const cv = deepFreeze(withEntry(blank(), 'experience').cv)
    expect(findHints(cv, facts)).toEqual(findHints(cv, facts))
  })

  it('has no hint that blocks or scores: a hint has only an id, a rule id, a message and a target', () => {
    for (const hint of findHints(blank(), { pageCount: 3 })) {
      expect(Object.keys(hint).sort()).toEqual(['id', 'message', 'ruleId', 'target'])
    }
  })
})
