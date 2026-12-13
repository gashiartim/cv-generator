import { describe, expect, it } from 'vitest'
import { CURRENT_SCHEMA_VERSION } from '~/cv'
import { InMemoryCVRepository } from '~/storage/in-memory-cv-repository'
import { readStoredCV } from '~/storage/stored-cv'
import { sequentialIds } from '~/storage/testing/fixtures'

describe('readStoredCV', () => {
  let tick = 0
  const context = { now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, ++tick)).toISOString(), newId: sequentialIds('r'), locale: 'en-GB' }
  const partial = { id: 'partial', schemaVersion: CURRENT_SCHEMA_VERSION, name: 'Partial' }

  it('reads a record with no timestamps the same way each time (it does not use the clock)', () => {
    expect(readStoredCV('partial', partial, context)?.updatedAt).toBe(readStoredCV('partial', partial, context)?.updatedAt)
  })

  it('so a compare-and-save can store such a record', async () => {
    const repository = new InMemoryCVRepository({ context, records: [['partial', partial]] })
    const first = (await repository.get('partial'))!

    expect(await repository.saveIfUnchanged({ ...first, name: 'Repaired', updatedAt: '2026-02-01T00:00:00.000Z' }, first.updatedAt)).toBe('saved')
  })
})
