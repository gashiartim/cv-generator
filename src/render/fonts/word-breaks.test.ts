import { describe, expect, it } from 'vitest'
import { MAX_WHOLE_WORD_LENGTH, wordBreaks } from '~/render/fonts/word-breaks'

describe('wordBreaks', () => {
  it('keeps a normal word whole', () => {
    expect(wordBreaks('engineering')).toEqual(['engineering'])
    expect(wordBreaks('x'.repeat(MAX_WHOLE_WORD_LENGTH))).toHaveLength(1)
  })

  it('lets a long word break after any character, with no hyphen and no lost text', () => {
    const word = 'https://example.com/a-very-long-path'
    const parts = wordBreaks(word)
    expect(parts.every((part) => typeof part === 'object' && part.hyphen === null)).toBe(true)
    expect(parts.map((part) => (typeof part === 'string' ? part : part.string)).join('')).toBe(word)
  })
})
