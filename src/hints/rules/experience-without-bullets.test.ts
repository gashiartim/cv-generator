import { describe, expect, it } from 'vitest'
import { experienceWithoutBulletsRule } from '~/hints/rules/experience-without-bullets'
import { blank, hide, withBullet, withEntry } from '~/hints/testing/cv-builders'

const facts = { pageCount: 1 }

describe('experienceWithoutBulletsRule', () => {
  it('gives no hint for a CV with no Experience entry', () => {
    expect(experienceWithoutBulletsRule.check(blank(), facts)).toEqual([])
  })

  it('gives a hint for an entry with no bullets, with its name and place', () => {
    const { cv, sectionId, entryId } = withEntry(blank(), 'experience', { role: 'Engineer', company: 'Acme' })
    const [hint] = experienceWithoutBulletsRule.check(cv, facts)
    expect(hint).toMatchObject({
      id: `experience-without-bullets:${entryId}`,
      target: { scope: 'section', sectionId, entryId, label: 'Engineer, Acme' },
    })
    expect(hint?.message).toContain('"Engineer, Acme"')
  })

  it('names an entry with no text by its position', () => {
    const [hint] = experienceWithoutBulletsRule.check(withEntry(blank(), 'experience').cv, facts)
    expect(hint?.target).toMatchObject({ label: 'Entry 1' })
  })

  it('gives no hint when the entry has a bullet with text', () => {
    const first = withEntry(blank(), 'experience')
    const { cv } = withBullet(first.cv, first.sectionId, first.entryId, 'Led a team')
    expect(experienceWithoutBulletsRule.check(cv, facts)).toEqual([])
  })

  it('counts a bullet with no text as no bullet', () => {
    const first = withEntry(blank(), 'experience')
    const { cv } = withBullet(first.cv, first.sectionId, first.entryId, '  ')
    expect(experienceWithoutBulletsRule.check(cv, facts)).toHaveLength(1)
  })

  it('gives one hint for each entry without bullets, in CV order', () => {
    const first = withEntry(blank(), 'experience', { role: 'A' })
    const second = withEntry(first.cv, 'experience', { role: 'B' })
    const third = withEntry(second.cv, 'experience', { role: 'C' })
    const withBulletOnB = withBullet(third.cv, second.sectionId, second.entryId, 'Did a thing').cv
    expect(experienceWithoutBulletsRule.check(withBulletOnB, facts).map((hint) => hint.target)).toMatchObject([
      { entryId: first.entryId },
      { entryId: third.entryId },
    ])
  })

  it('does not check other section types or a hidden section', () => {
    const education = withEntry(blank(), 'education')
    expect(experienceWithoutBulletsRule.check(education.cv, facts)).toEqual([])
    const experience = withEntry(blank(), 'experience')
    expect(experienceWithoutBulletsRule.check(hide(experience.cv, 'experience'), facts)).toEqual([])
  })
})
