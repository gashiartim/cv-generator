import { describe, expect, it } from 'vitest'
import { BULLET_MAX_CHARACTERS, bulletTooLongRule } from '~/hints/rules/bullet-too-long'
import { blank, hide, withBullet, withEntry, withSection } from '~/hints/testing/cv-builders'

const facts = { pageCount: 1 }

function cvWithBullet(text: string, type: 'experience' | 'projects' = 'experience') {
  const base = type === 'projects' ? withSection(blank(), 'projects') : blank()
  const entry = withEntry(base, type, type === 'experience' ? { role: 'Engineer' } : {})
  return { ...entry, ...withBullet(entry.cv, entry.sectionId, entry.entryId, text) }
}

describe('bulletTooLongRule', () => {
  it.each([
    { name: 'a short bullet', text: 'Led a team', hints: 0 },
    { name: 'exactly the limit', text: 'x'.repeat(BULLET_MAX_CHARACTERS), hints: 0 },
    { name: 'one character over the limit', text: 'x'.repeat(BULLET_MAX_CHARACTERS + 1), hints: 1 },
    { name: 'spaces around the limit do not count', text: ` ${'x'.repeat(BULLET_MAX_CHARACTERS)} `, hints: 0 },
  ])('$name gives $hints hint(s)', ({ text, hints }) => {
    expect(bulletTooLongRule.check(cvWithBullet(text).cv, facts)).toHaveLength(hints)
  })

  it('points to the bullet and names its place', () => {
    const { cv, sectionId, entryId, bulletId } = cvWithBullet('x'.repeat(BULLET_MAX_CHARACTERS + 1))
    const [hint] = bulletTooLongRule.check(cv, facts)
    expect(hint).toMatchObject({
      id: `bullet-too-long:${bulletId}`,
      target: { scope: 'section', sectionId, entryId, bulletId, label: 'Bullet 1 of Engineer' },
    })
  })

  it('checks the bullets of every section type that has bullets', () => {
    expect(bulletTooLongRule.check(cvWithBullet('x'.repeat(300), 'projects').cv, facts)).toHaveLength(1)
  })

  it('does not check a hidden section', () => {
    const { cv } = cvWithBullet('x'.repeat(300))
    expect(bulletTooLongRule.check(hide(cv, 'experience'), facts)).toEqual([])
  })
})
