import { describe, expect, it } from 'vitest'
import { createCV, type CV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { legacyNotice } from '~/editor/session/legacy-notice'
import { chooseStartCV } from '~/editor/session/start-cv'
import { InMemoryCVRepository, moveLegacyCV, type LegacyCVMoveResult } from '~/storage'

const NOW = '2026-03-01T09:00:00.000Z'

function setup() {
  const newId = sequentialIds('id')
  const context = { now: () => NOW, newId, locale: 'en-GB' }
  const repository = new InMemoryCVRepository({ context })
  return { repository, context }
}

const cvUpdatedAt = (name: string, updatedAt: string, newId = sequentialIds(name)): CV => ({
  ...createCV({ now: NOW, newId, name }),
  updatedAt,
})

describe('chooseStartCV (/editor with no CV id)', () => {
  it('opens the CV that the move of the old data made', async () => {
    const { repository, context } = setup()
    const storage = new Map([['craftcv:state', JSON.stringify({ version: 2, state: { personal: { name: 'Jane' } } })]])
    const legacyMove = await moveLegacyCV({
      source: { getItem: (key) => storage.get(key) ?? null, removeItem: (key) => void storage.delete(key) },
      repository,
      context,
    })
    expect(legacyMove.status).toBe('moved')
    await repository.save(cvUpdatedAt('Newer', '2027-01-01T00:00:00.000Z'))

    const choice = await chooseStartCV({ repository, legacyMove })
    expect(choice).toEqual({ kind: 'open', cvId: legacyMove.status === 'moved' ? legacyMove.cv.id : null })
  })

  it('goes to the CV list when the user has CVs and nothing was moved', async () => {
    const { repository } = setup()
    await repository.save(cvUpdatedAt('Older', '2026-01-01T00:00:00.000Z'))
    expect(await chooseStartCV({ repository, legacyMove: { status: 'already-moved' } })).toEqual({ kind: 'cv-list' })
  })

  it.each<LegacyCVMoveResult>([
    { status: 'no-legacy-data' },
    { status: 'already-moved' },
    { status: 'unreadable', reason: 'invalid-json' },
    { status: 'storage-failed', error: new Error('quota') },
  ])('goes to the start screen and makes no CV when there is no CV ($status)', async (legacyMove) => {
    const { repository } = setup()
    expect(await chooseStartCV({ repository, legacyMove })).toEqual({ kind: 'start-screen' })
    expect(await repository.list()).toEqual([])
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
