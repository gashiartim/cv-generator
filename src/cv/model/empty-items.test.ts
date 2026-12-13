import { describe, expect, it } from 'vitest'
import { isBulletEmpty, isLinkEmpty, isSkillEmpty, type RichText } from '~/cv'

/**
 * An item is empty only when it has no content of any kind (every field of
 * its model type): deleting it then needs no undo. A link URL is content.
 */
describe('empty items (no content of any kind)', () => {
  it.each<[string, RichText, boolean]>([
    ['no spans', [], true],
    ['only spaces', [{ text: '   ' }], true],
    ['bold spaces', [{ text: ' ', bold: true }], true],
    ['text', [{ text: 'Led a team' }], false],
    ['a link with a blank label', [{ text: ' ', href: 'https://example.com' }], false],
    ['a link with an empty label', [{ text: '', href: 'https://example.com' }], false],
  ])('bullet with %s: empty is %s', (_name, text, empty) => {
    expect(isBulletEmpty({ text })).toBe(empty)
  })

  it.each([
    ['', true],
    ['  ', true],
    ['TypeScript', false],
  ])('skill named %j: empty is %s', (name, empty) => {
    expect(isSkillEmpty({ name })).toBe(empty)
  })

  it.each([
    [{ url: '', label: '' }, true],
    [{ url: ' ', label: '  ' }, true],
    [{ url: 'example.com', label: '' }, false],
    [{ url: '', label: 'Portfolio' }, false],
  ])('link %j: empty is %s', (link, empty) => {
    expect(isLinkEmpty(link)).toBe(empty)
  })
})
