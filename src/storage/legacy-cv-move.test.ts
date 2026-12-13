import { IDBFactory } from 'fake-indexeddb'
import { describe, expect, it } from 'vitest'
import { CURRENT_SCHEMA_VERSION, type CV } from '~/cv'
import type { CreateResult, CVCreator, CVReader, CVRepository } from '~/storage/cv-repository'
import { InMemoryCVRepository } from '~/storage/in-memory-cv-repository'
import { openCVDatabase } from '~/storage/indexeddb/cv-database'
import { IndexedDBCVRepository } from '~/storage/indexeddb/indexeddb-cv-repository'
import { legacyCVId, LEGACY_STORAGE_KEY, moveLegacyCV, type LegacyCVSource } from '~/storage/legacy-cv-move'
import { legacyV2Wrapper, testStoredContext } from '~/storage/testing/fixtures'

const context = testStoredContext()

/** A Storage-like source over a Map, that records removals in `events`. */
class FakeSource implements LegacyCVSource {
  readonly items = new Map<string, string>()
  failRemove = false

  constructor(
    value: string | null,
    readonly events: string[] = [],
  ) {
    if (value !== null) this.set(value)
  }

  /** What a tab of the old version does on each change. */
  set(value: string): void {
    this.items.set(LEGACY_STORAGE_KEY, value)
  }

  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }

  removeItem(key: string): void {
    this.events.push('remove')
    if (this.failRemove) throw new Error('SecurityError')
    this.items.delete(key)
  }
}

/** The ports the move uses, recording calls in `events`. It can fail on purpose. */
class RecordingRepository implements Pick<CVReader, 'get'>, CVCreator {
  failCreate = false
  loseCreates = false
  /** Called after the create, before the move reads back. */
  afterCreate: () => void = () => {}

  constructor(
    private readonly inner: CVRepository,
    readonly events: string[] = [],
  ) {}

  get(id: string): Promise<CV | null> {
    this.events.push('get')
    return this.inner.get(id)
  }

  async create(cv: CV): Promise<CreateResult> {
    this.events.push('create')
    if (this.failCreate) throw new Error('QuotaExceededError')
    const result = this.loseCreates ? 'created' : await this.inner.create(cv)
    this.events.push(result)
    this.afterCreate()
    return result
  }
}

const legacyJson = JSON.stringify(legacyV2Wrapper)
const changedLegacyJson = JSON.stringify({
  ...legacyV2Wrapper,
  state: { ...legacyV2Wrapper.state, summary: 'Written in a tab of the old version.' },
})

const repositories: Array<{ name: string; make: () => Promise<CVRepository> }> = [
  { name: 'IndexedDB (fake-indexeddb)', make: async () => new IndexedDBCVRepository(await openCVDatabase(new IDBFactory()), context) },
  { name: 'in memory', make: async () => new InMemoryCVRepository({ context }) },
]

describe.each(repositories)('moveLegacyCV into $name', ({ make }) => {
  it('converts the old CV with the migration chain and saves it as the first CV', async () => {
    const repository = await make()
    const source = new FakeSource(legacyJson)

    const result = await moveLegacyCV({ source, repository, context })

    expect(result.status).toBe('moved')
    const list = await repository.list()
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({
      id: legacyCVId(legacyJson),
      schemaVersion: CURRENT_SCHEMA_VERSION,
      contactDetails: { name: 'Jane Doe', professionalTitle: 'Senior Frontend Engineer', email: 'jane@example.com' },
    })
    expect(result).toEqual({ status: 'moved', cv: list[0] })
    expect(source.getItem(LEGACY_STORAGE_KEY)).toBeNull()
  })

  it('does nothing when there is no old data', async () => {
    const repository = await make()

    expect(await moveLegacyCV({ source: new FakeSource(null), repository, context })).toEqual({ status: 'no-legacy-data' })
    expect(await repository.list()).toEqual([])
  })

  it.each([
    { raw: '{not json', reason: 'invalid-json' },
    { raw: JSON.stringify({ hello: 'world' }), reason: 'unreadable' },
    { raw: JSON.stringify('a string'), reason: 'unreadable' },
    { raw: JSON.stringify({ version: 0, state: {} }), reason: 'unknown-version' },
    { raw: JSON.stringify({ schemaVersion: CURRENT_SCHEMA_VERSION + 1 }), reason: 'newer-version' },
  ])('keeps corrupt old data ($reason), saves nothing and does not fail', async ({ raw, reason }) => {
    const repository = await make()
    const source = new FakeSource(raw)

    expect(await moveLegacyCV({ source, repository, context })).toEqual({ status: 'unreadable', reason })
    expect(await repository.list()).toEqual([])
    expect(source.getItem(LEGACY_STORAGE_KEY)).toBe(raw)
  })

  it('makes no second copy when it runs twice', async () => {
    const repository = await make()
    const source = new FakeSource(legacyJson)

    await moveLegacyCV({ source, repository, context })
    const second = await moveLegacyCV({ source, repository, context })

    expect(second).toEqual({ status: 'no-legacy-data' })
    expect(await repository.list()).toHaveLength(1)
  })

  it('makes no second copy when two tabs move at the same time', async () => {
    const repository = await make()
    const source = new FakeSource(legacyJson)

    const results = await Promise.all([
      moveLegacyCV({ source, repository, context }),
      moveLegacyCV({ source, repository, context }),
    ])

    expect(results.map((result) => result.status).sort()).toEqual(['already-moved', 'moved'])
    expect(await repository.list()).toHaveLength(1)
  })

  it('makes no second copy and keeps later edits when the old key could not be removed', async () => {
    const repository = await make()
    const source = new FakeSource(legacyJson)
    source.failRemove = true
    const first = await moveLegacyCV({ source, repository, context })
    if (first.status !== 'moved') throw new Error(`Not moved: ${first.status}`)
    await repository.save({ ...first.cv, name: 'Edited after the move' })
    source.failRemove = false

    const second = await moveLegacyCV({ source, repository, context })

    expect(second).toEqual({ status: 'already-moved' })
    expect((await repository.list()).map((cv) => cv.name)).toEqual(['Edited after the move'])
    expect(source.getItem(LEGACY_STORAGE_KEY)).toBeNull()
  })

  it('moves changed old data from a tab of the old version as a new CV', async () => {
    const repository = await make()
    const source = new FakeSource(legacyJson)
    await moveLegacyCV({ source, repository, context })
    source.set(changedLegacyJson)

    const second = await moveLegacyCV({ source, repository, context })

    expect(second.status).toBe('moved')
    const ids = (await repository.list()).map((cv) => cv.id).sort()
    expect(ids).toEqual([legacyCVId(legacyJson), legacyCVId(changedLegacyJson)].sort())
    expect(JSON.stringify(await repository.get(legacyCVId(changedLegacyJson)))).toContain('Written in a tab of the old version.')
    expect(source.getItem(LEGACY_STORAGE_KEY)).toBeNull()
  })

  it('keeps old data that a tab of the old version writes during the move', async () => {
    const inner = await make()
    const repository = new RecordingRepository(inner)
    const source = new FakeSource(legacyJson)
    repository.afterCreate = () => source.set(changedLegacyJson)

    expect((await moveLegacyCV({ source, repository, context })).status).toBe('moved')
    expect(source.getItem(LEGACY_STORAGE_KEY)).toBe(changedLegacyJson)

    expect((await moveLegacyCV({ source, repository: inner, context })).status).toBe('moved')
    expect(await inner.list()).toHaveLength(2)
  })

  it('does not replace a stored record that cannot be read', async () => {
    const repository = await make()
    const newer = { id: legacyCVId(legacyJson), schemaVersion: CURRENT_SCHEMA_VERSION + 1, name: 'From a newer version' }
    const seeded = new RecordingRepository(repository)
    await repository.save(newer as unknown as CV)

    await moveLegacyCV({ source: new FakeSource(legacyJson), repository: seeded, context })

    expect(seeded.events).not.toContain('created')
    expect(await repository.get(newer.id)).toBeNull()
  })

  it('removes the old key only after the new CV is confirmed', async () => {
    const events: string[] = []
    const repository = new RecordingRepository(await make(), events)

    await moveLegacyCV({ source: new FakeSource(legacyJson, events), repository, context })

    expect(events).toEqual(['create', 'created', 'get', 'remove'])
  })

  it('keeps the old data when the save fails', async () => {
    const repository = new RecordingRepository(await make())
    repository.failCreate = true
    const source = new FakeSource(legacyJson)

    const result = await moveLegacyCV({ source, repository, context })

    expect(result.status).toBe('storage-failed')
    expect(source.getItem(LEGACY_STORAGE_KEY)).toBe(legacyJson)
  })

  it('keeps the old data when the saved CV cannot be read back', async () => {
    const repository = new RecordingRepository(await make())
    repository.loseCreates = true
    const source = new FakeSource(legacyJson)

    const result = await moveLegacyCV({ source, repository, context })

    expect(result.status).toBe('storage-failed')
    expect(source.getItem(LEGACY_STORAGE_KEY)).toBe(legacyJson)
  })

  it('moves the CV on a later start after a failed save', async () => {
    const inner = await make()
    const failing = new RecordingRepository(inner)
    failing.failCreate = true
    const source = new FakeSource(legacyJson)
    await moveLegacyCV({ source, repository: failing, context })

    const retry = await moveLegacyCV({ source, repository: inner, context })

    expect(retry.status).toBe('moved')
    expect(await inner.list()).toHaveLength(1)
  })
})

describe('moveLegacyCV with old storage that cannot be read', () => {
  it('reports no old data and does not fail', async () => {
    const source: LegacyCVSource = {
      getItem: () => {
        throw new Error('SecurityError')
      },
      removeItem: () => undefined,
    }

    const result = await moveLegacyCV({ source, repository: new InMemoryCVRepository({ context }), context })

    expect(result).toEqual({ status: 'no-legacy-data' })
  })
})

describe('legacyCVId', () => {
  it('is the same for the same old data and different for changed old data', () => {
    expect(legacyCVId(legacyJson)).toBe(legacyCVId(legacyJson))
    expect(legacyCVId(changedLegacyJson)).not.toBe(legacyCVId(legacyJson))
    expect(legacyCVId(legacyJson)).toMatch(/^legacy-[0-9a-f]{14}$/)
  })
})
