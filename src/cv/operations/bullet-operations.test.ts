import { describe, expect, it } from 'vitest'
import {
  addBullet,
  addEntry,
  addSection,
  moveBullet,
  removeBullet,
  toPlainText,
  updateBullet,
  type CV,
  type SectionType,
  createId,
} from '~/cv'
import { blankCV, deepFreeze, entriesOf } from '~/cv/testing/test-helpers'

function entryIn(type: SectionType): { cv: CV; sectionId: string; entryId: string } {
  const base = addSection(blankCV(), createId, type)
  const sectionId = base.sections.at(-1)!.id
  const cv = addEntry(base, createId, sectionId)
  return { cv, sectionId, entryId: entriesOf(cv, sectionId)[0]!.id }
}

function bulletTexts(cv: CV, sectionId: string, entryId: string): string[] {
  const entry = entriesOf(cv, sectionId).find((item) => item.id === entryId) as
    | { bullets: { text: { text: string }[] }[] }
    | undefined
  return (entry?.bullets ?? []).map((bullet) => toPlainText(bullet.text))
}

function bulletIds(cv: CV, sectionId: string, entryId: string): string[] {
  const entry = entriesOf(cv, sectionId).find((item) => item.id === entryId)
  return ((entry?.bullets ?? []) as { id: string }[]).map((bullet) => bullet.id)
}

describe('bullet operations', () => {
  it.each(['experience', 'education', 'projects', 'custom'] as const)('adds bullets to a %s entry', (type) => {
    const { cv, sectionId, entryId } = entryIn(type)

    const result = addBullet(addBullet(deepFreeze(cv), createId, sectionId, entryId, [{ text: 'One' }]), createId, sectionId, entryId)

    expect(bulletTexts(result, sectionId, entryId)).toEqual(['One', ''])
  })

  it('updates, removes and moves a bullet', () => {
    const start = entryIn('experience')
    let cv = start.cv
    for (const text of ['A', 'B', 'C']) cv = addBullet(cv, createId, start.sectionId, start.entryId, [{ text }])
    cv = deepFreeze(cv)
    const { sectionId, entryId } = start
    const [a, b, c] = bulletIds(cv, sectionId, entryId)

    const bold = updateBullet(cv, sectionId, entryId, b!, [{ text: 'B', bold: true }])
    expect(bulletTexts(bold, sectionId, entryId)).toEqual(['A', 'B', 'C'])
    expect(entriesOf(bold, sectionId)[0]?.bullets).toMatchObject([{}, { text: [{ text: 'B', bold: true }] }, {}])

    expect(bulletTexts(removeBullet(cv, sectionId, entryId, a!), sectionId, entryId)).toEqual(['B', 'C'])
    expect(bulletTexts(moveBullet(cv, sectionId, entryId, c!, 0), sectionId, entryId)).toEqual(['C', 'A', 'B'])
  })

  it('does nothing for an entry with no bullets', () => {
    const { cv, sectionId, entryId } = entryIn('languages')
    const frozen = deepFreeze(cv)

    expect(addBullet(frozen, createId, sectionId, entryId)).toBe(frozen)
  })

  it('returns the same CV for unknown ids', () => {
    const { cv, sectionId, entryId } = entryIn('experience')
    const frozen = deepFreeze(cv)

    expect(addBullet(frozen, createId, sectionId, 'missing')).toBe(frozen)
    expect(updateBullet(frozen, sectionId, entryId, 'missing', [])).toBe(frozen)
    expect(removeBullet(frozen, sectionId, entryId, 'missing')).toBe(frozen)
    expect(moveBullet(frozen, sectionId, entryId, 'missing', 0)).toBe(frozen)
  })
})
