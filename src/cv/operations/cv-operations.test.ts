import { describe, expect, it } from 'vitest'
import {
  addBullet,
  addEntry,
  duplicateCV,
  markBackedUp,
  renameCV,
  setPaperSize,
  setTemplate,
  touchCV,
  updateStyleOptions,
  createId,
  laterTimestamp,
  keepLaterBackupTime,
} from '~/cv'
import { allIds, blankCV, deepFreeze, LATER, sectionOfType, withoutIds } from '~/cv/testing/test-helpers'

describe('CV operations', () => {
  it('renames the CV', () => {
    const cv = deepFreeze(blankCV())

    expect(renameCV(cv, 'Backend – Initech').name).toBe('Backend – Initech')
    expect(cv.name).toBe('My CV')
  })

  it('sets the template', () => {
    expect(setTemplate(deepFreeze(blankCV()), 'classic').templateId).toBe('classic')
  })

  it('changes only the given style options', () => {
    const cv = updateStyleOptions(deepFreeze(blankCV()), { density: 'compact' })

    expect(cv.styleOptions).toEqual({ accentColor: '#2563eb', fontPairId: 'default', density: 'compact' })
  })

  it('sets the paper size', () => {
    expect(setPaperSize(deepFreeze(blankCV()), 'letter').paperSize).toBe('letter')
  })

  it('sets updatedAt and lastBackupAt', () => {
    const cv = deepFreeze(blankCV())

    expect(touchCV(cv, LATER).updatedAt).toBe(LATER)
    expect(markBackedUp(cv, LATER).lastBackupAt).toBe(LATER)
  })
})

describe('duplicateCV', () => {
  function filledCV() {
    const cv = blankCV()
    const experience = sectionOfType(cv, 'experience')
    const withEntry = addEntry(cv, createId, experience.id)
    const entryId = (sectionOfType(withEntry, 'experience').content as { entries: { id: string }[] }).entries[0]!.id
    return deepFreeze(markBackedUp(addBullet(withEntry, createId, experience.id, entryId, [{ text: 'Shipped' }]), LATER))
  }

  it('copies all content with new ids everywhere', () => {
    const cv = filledCV()
    const copy = duplicateCV(cv, { newId: createId, now: LATER })

    expect(withoutIds(copy.sections)).toEqual(withoutIds(cv.sections))
    const originalIds = new Set(allIds(cv))
    expect(allIds(copy).some((id) => originalIds.has(id))).toBe(false)
    expect(allIds(copy)).toHaveLength(allIds(cv).length)
  })

  it('names the copy, sets new timestamps and clears the backup time', () => {
    const copy = duplicateCV(filledCV(), { newId: createId, now: LATER })

    expect(copy).toMatchObject({ name: 'My CV (copy)', createdAt: LATER, updatedAt: LATER, lastBackupAt: null })
    expect(duplicateCV(filledCV(), { newId: createId, now: LATER, name: 'Other' }).name).toBe('Other')
  })
})

describe('laterTimestamp', () => {
  it('gives now when it is later, else one millisecond after the previous time', () => {
    expect(laterTimestamp('2026-03-02T09:00:00.000Z', '2026-03-01T09:00:00.000Z')).toBe('2026-03-02T09:00:00.000Z')
    expect(laterTimestamp('2026-03-01T09:00:00.000Z', '2026-03-02T09:00:00.000Z')).toBe('2026-03-02T09:00:00.001Z')
    expect(laterTimestamp('2026-03-02T09:00:00.000Z', '2026-03-02T09:00:00.000Z')).toBe('2026-03-02T09:00:00.001Z')
  })

  it('gives now when the previous time does not parse', () => {
    expect(laterTimestamp('2026-03-01T09:00:00.000Z', 'not a time')).toBe('2026-03-01T09:00:00.000Z')
  })
})

describe('keepLaterBackupTime (the backup time of a stored CV never goes back)', () => {
  const cv = deepFreeze(blankCV())
  const backedUp = (time: string | null) => ({ ...cv, lastBackupAt: time })

  it.each([
    ['no backup time on both', null, null, null],
    ['only the stored CV has one', null, '2026-03-01T00:00:00.000Z', '2026-03-01T00:00:00.000Z'],
    ['the stored one is later', '2026-02-01T00:00:00.000Z', '2026-03-01T00:00:00.000Z', '2026-03-01T00:00:00.000Z'],
    ['the new one is later', '2026-04-01T00:00:00.000Z', '2026-03-01T00:00:00.000Z', '2026-04-01T00:00:00.000Z'],
    ['only the new CV has one', '2026-04-01T00:00:00.000Z', null, '2026-04-01T00:00:00.000Z'],
  ])('%s', (_name, next, stored, expected) => {
    expect(keepLaterBackupTime(backedUp(next), backedUp(stored)).lastBackupAt).toBe(expected)
  })

  it('returns the same CV when it has the later time', () => {
    const next = backedUp('2026-04-01T00:00:00.000Z')
    expect(keepLaterBackupTime(next, backedUp(null))).toBe(next)
  })
})
