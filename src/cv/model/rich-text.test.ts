import { describe, expect, it } from 'vitest'
import { isRichTextEmpty, normalizeRichText, richTextFromPlain, toPlainText } from '~/cv'

describe('rich text', () => {
  it('converts plain text to one span and back', () => {
    const richText = richTextFromPlain('Led a team')

    expect(richText).toEqual([{ text: 'Led a team' }])
    expect(toPlainText(richText)).toBe('Led a team')
  })

  it('converts empty plain text to no spans', () => {
    expect(richTextFromPlain('')).toEqual([])
  })

  it('keeps bold, italic and links as span formats', () => {
    const richText = [
      { text: 'Built ' },
      { text: 'CraftCV', bold: true as const, href: 'https://example.com' },
      { text: ' fast', italic: true as const },
    ]

    expect(toPlainText(richText)).toBe('Built CraftCV fast')
    expect(normalizeRichText(richText)).toEqual([
      { text: 'Built ' },
      { text: 'CraftCV', bold: true, href: 'https://example.com' },
      { text: ' fast', italic: true },
    ])
  })

  it('tells when text has no visible characters', () => {
    expect(isRichTextEmpty([])).toBe(true)
    expect(isRichTextEmpty([{ text: '  ' }, { text: '', bold: true }])).toBe(true)
    expect(isRichTextEmpty([{ text: 'a' }])).toBe(false)
  })

  it('normalizes: drops empty spans and joins neighbours with the same format', () => {
    const normalized = normalizeRichText([
      { text: 'a' },
      { text: '' },
      { text: 'b' },
      { text: 'c', bold: true },
      { text: 'd', bold: true },
      { text: 'e', href: 'https://x.dev' },
      { text: 'f', href: 'https://y.dev' },
    ])

    expect(normalized).toEqual([
      { text: 'ab' },
      { text: 'cd', bold: true },
      { text: 'e', href: 'https://x.dev' },
      { text: 'f', href: 'https://y.dev' },
    ])
  })
})
