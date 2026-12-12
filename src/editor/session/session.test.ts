import { describe, expect, it } from 'vitest'
import { createCV, type CV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { legacyNotice } from '~/editor/session/legacy-notice'
import { chooseStartCV, FIRST_CV_ID } from '~/editor/session/start-cv'
import { InMemoryCVRepository, moveLegacyCV, type LegacyCVMoveResult } from '~/storage'

const NOW = '2026-03-01T09:00:00.000Z'

function setup() {
  const newId = sequentialIds('id')
  const context = { now: () => NOW, newId, locale: 'en-GB' }
  const repository = new InMemoryCVRepository({ context })
  const createBlankCV = () => createCV({ now: NOW, locale: 'en-GB', newId })
  return { repository, context, createBlankCV }
}

const cvUpdatedAt = (name: string, updatedAt: string, newId = sequentialIds(name)): CV => ({
  ...createCV({ now: NOW, newId, name }),
  updatedAt,
})

describe('chooseStartCV', () => {
  it('opens the CV that the move of the old data made', async () => {
    const { repository, context, createBlankCV } = setup()
    const storage = new Map([['craftcv:state', JSON.stringify({ version: 2, state: { personal: { name: 'Jane' } } })]])
    const legacyMove = await moveLegacyCV({
      source: { getItem: (key) => storage.get(key) ?? null, removeItem: (key) => void storage.delete(key) },
      repository,
      context,
    })
    expect(legacyMove.status).toBe('moved')
    await repository.save(cvUpdatedAt('Newer', '2027-01-01T00:00:00.000Z'))

    const id = await chooseStartCV({ repository, legacyMove, createBlankCV })
    expect(id).toBe(legacyMove.status === 'moved' ? legacyMove.cv.id : null)
    expect((await repository.get(id))?.contactDetails.name).toBe('Jane')
  })

  it('opens the most recently changed CV when there was nothing to move', async () => {
    const { repository, createBlankCV } = setup()
    const older = cvUpdatedAt('Older', '2026-01-01T00:00:00.000Z')
    const newer = cvUpdatedAt('Newer', '2026-02-01T00:00:00.000Z')
    await repository.save(older)
    await repository.save(newer)
    expect(await chooseStartCV({ repository, legacyMove: { status: 'no-legacy-data' }, createBlankCV })).toBe(newer.id)
  })

  it.each<LegacyCVMoveResult>([
    { status: 'no-legacy-data' },
    { status: 'already-moved' },
    { status: 'unreadable', reason: 'invalid-json' },
    { status: 'storage-failed', error: new Error('quota') },
  ])('stores and opens a new blank CV when there is no CV ($status)', async (legacyMove) => {
    const { repository, createBlankCV } = setup()
    const id = await chooseStartCV({ repository, legacyMove, createBlankCV })
    const list = await repository.list()
    expect(list.map((cv) => cv.id)).toEqual([id])
  })

  it('two starts at the same time (two tabs) make one blank CV', async () => {
    const { repository, createBlankCV } = setup()
    const legacyMove = { status: 'no-legacy-data' } as const
    const ids = await Promise.all([
      chooseStartCV({ repository, legacyMove, createBlankCV }),
      chooseStartCV({ repository, legacyMove, createBlankCV }),
    ])
    expect(ids).toEqual([FIRST_CV_ID, FIRST_CV_ID])
    expect(await repository.list()).toHaveLength(1)
  })

  it('keeps an unreadable record with the first id and makes another CV', async () => {
    const { context, createBlankCV } = setup()
    const repository = new InMemoryCVRepository({ context, records: [[FIRST_CV_ID, { id: FIRST_CV_ID, schemaVersion: 999 }]] })
    const id = await chooseStartCV({ repository, legacyMove: { status: 'no-legacy-data' }, createBlankCV })
    expect(id).not.toBe(FIRST_CV_ID)
    expect((await repository.list()).map((cv) => cv.id)).toEqual([id])
  })
})

describe('legacyNotice', () => {
  it('tells the user about a moved, unreadable or not moved old CV', () => {
    expect(legacyNotice({ status: 'moved', cv: createCV({ now: NOW, newId: sequentialIds() }) })?.tone).toBe('info')
    expect(legacyNotice({ status: 'unreadable', reason: 'invalid-json' })?.tone).toBe('warning')
    expect(legacyNotice({ status: 'storage-failed', error: null })?.tone).toBe('warning')
  })

  it('says nothing when there was nothing to move', () => {
    expect(legacyNotice({ status: 'no-legacy-data' })).toBeNull()
    expect(legacyNotice({ status: 'already-moved' })).toBeNull()
  })
})
