import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CV_DATABASE_VERSION, CV_STORE, CVDatabaseTimeoutError, openCVDatabase, type Deadline } from '~/storage/indexeddb/cv-database'
import { IndexedDBCVRepository } from '~/storage/indexeddb/indexeddb-cv-repository'
import { describeCVRepositoryContract, type RawRecords } from '~/storage/testing/cv-repository-contract'
import { exampleCV, testStoredContext } from '~/storage/testing/fixtures'

/** Writes raw records past the repository, as old or broken data would be. */
async function putRaw(database: IDBDatabase, records: RawRecords): Promise<void> {
  const transaction = database.transaction(CV_STORE, 'readwrite')
  for (const [, value] of records) transaction.objectStore(CV_STORE).put(value)
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}

async function openRepository(factory = new IDBFactory(), records: RawRecords = []) {
  const database = await openCVDatabase(factory)
  await putRaw(database, records)
  return { database, repository: new IndexedDBCVRepository(database, testStoredContext()) }
}

describeCVRepositoryContract('IndexedDBCVRepository', async (records) => (await openRepository(undefined, records)).repository)

describe('IndexedDBCVRepository', () => {
  it('keeps the CVs when the database is opened again', async () => {
    const factory = new IDBFactory()
    const first = await openRepository(factory)
    const cv = exampleCV()
    await first.repository.save(cv)
    first.database.close()

    const second = await openRepository(factory)

    expect(await second.repository.list()).toEqual([cv])
  })

  it('leaves out a record whose key is not a string', async () => {
    const good = exampleCV()
    const { repository } = await openRepository(undefined, [
      ['7', { id: 7, schemaVersion: 3 }],
      [good.id, good],
    ])

    expect(await repository.list()).toEqual([good])
  })

  it('rejects a save when the database is closed', async () => {
    const { database, repository } = await openRepository()
    database.close()

    await expect(repository.save(exampleCV())).rejects.toThrow()
  })

  describe('when the transaction is aborted', () => {
    afterEach(() => {
      vi.restoreAllMocks()
    })

    function abortOnWrite(method: 'put' | 'add') {
      vi.spyOn(IDBObjectStore.prototype, method).mockImplementation(function (this: globalThis.IDBObjectStore) {
        this.transaction.abort()
        return {} as IDBRequest<IDBValidKey>
      })
    }

    it('rejects save with an Error and stores nothing', async () => {
      const { repository } = await openRepository()
      abortOnWrite('put')

      await expect(repository.save(exampleCV())).rejects.toBeInstanceOf(Error)
      vi.restoreAllMocks()
      expect(await repository.list()).toEqual([])
    })

    it('rejects create with an Error', async () => {
      const { repository } = await openRepository()
      abortOnWrite('add')

      await expect(repository.create(exampleCV())).rejects.toBeInstanceOf(Error)
    })
  })

  it('rejects with the request error when a request fails inside the transaction', async () => {
    const { repository } = await openRepository()
    const cv = exampleCV()
    await repository.save(cv)
    // `add` of a stored id fails later with a ConstraintError that bubbles to the transaction.
    const add = IDBObjectStore.prototype.add
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: globalThis.IDBObjectStore, value: unknown) {
      return add.call(this, value)
    })

    try {
      await expect(repository.save(cv)).rejects.toMatchObject({ name: 'ConstraintError' })
    } finally {
      vi.restoreAllMocks()
    }
  })
})

describe('openCVDatabase', () => {
  it('creates the schema of the current version', async () => {
    const database = await openCVDatabase(new IDBFactory())

    expect(database.version).toBe(CV_DATABASE_VERSION)
    expect(Array.from(database.objectStoreNames)).toEqual([CV_STORE])
  })

  it('rejects when the open does not finish within the deadline', async () => {
    const neverOpens = { open: () => ({}) } as unknown as globalThis.IDBFactory
    let expire = () => {}
    const deadline: Deadline = (onExpire) => {
      expire = onExpire
      return () => {}
    }

    const opening = openCVDatabase(neverOpens, { deadline })
    expire()

    await expect(opening).rejects.toBeInstanceOf(CVDatabaseTimeoutError)
  })

  it('cancels the deadline when the database opens', async () => {
    const cancel = vi.fn()

    await openCVDatabase(new IDBFactory(), { deadline: () => cancel })

    expect(cancel).toHaveBeenCalledOnce()
  })
})
