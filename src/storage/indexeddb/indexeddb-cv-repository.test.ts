import { IDBFactory } from 'fake-indexeddb'
import { describe, expect, it } from 'vitest'
import { CV_STORE, openCVDatabase } from '~/storage/indexeddb/cv-database'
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

  it('rejects a save that cannot be committed', async () => {
    const { database, repository } = await openRepository()
    database.close()

    await expect(repository.save(exampleCV())).rejects.toThrow()
  })
})
