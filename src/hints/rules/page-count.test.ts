import { describe, expect, it } from 'vitest'
import { pageCountRule } from '~/hints/rules/page-count'
import { blank } from '~/hints/testing/cv-builders'

describe('pageCountRule', () => {
  it.each([
    { pageCount: null, hints: 0 },
    { pageCount: 1, hints: 0 },
    { pageCount: 2, hints: 0 },
    { pageCount: 3, hints: 1 },
    { pageCount: 6, hints: 1 },
  ])('$pageCount pages give $hints hint(s)', ({ pageCount, hints }) => {
    expect(pageCountRule.check(blank(), { pageCount })).toHaveLength(hints)
  })

  it('is about the whole document, so it has no place to go to', () => {
    const [hint] = pageCountRule.check(blank(), { pageCount: 3 })
    expect(hint).toMatchObject({ id: 'page-count', target: { scope: 'document' } })
    expect(hint?.message).toContain('3 pages')
  })
})
