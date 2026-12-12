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
