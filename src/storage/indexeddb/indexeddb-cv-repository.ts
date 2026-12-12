import type { CV } from '~/cv'
import type { CVRepository } from '~/storage/cv-repository'
import { CV_STORE } from '~/storage/indexeddb/cv-database'
import { compareForList, readStoredCV, type StoredCVContext } from '~/storage/stored-cv'

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

/** Resolves when the transaction is committed, rejects when it fails or is aborted. */
function committed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error ?? new Error('The transaction was aborted'))
  })
}

/**
 * A CVRepository on IndexedDB. One record per CV in the `cvs` store, keyed by
 * the CV id. Open the database with `openCVDatabase` and pass it in.
 */
export class IndexedDBCVRepository implements CVRepository {
  constructor(
    private readonly database: IDBDatabase,
    private readonly context: StoredCVContext,
  ) {}

  async list(): Promise<CV[]> {
    const store = this.database.transaction(CV_STORE, 'readonly').objectStore(CV_STORE)
    const [keys, values] = await Promise.all([requestResult(store.getAllKeys()), requestResult(store.getAll())])
    return keys
      .map((key, index) => (typeof key === 'string' ? readStoredCV(key, values[index], this.context) : null))
      .filter((cv): cv is CV => cv !== null)
      .sort(compareForList)
  }

  async get(id: string): Promise<CV | null> {
    const store = this.database.transaction(CV_STORE, 'readonly').objectStore(CV_STORE)
    const raw: unknown = await requestResult(store.get(id))
    return raw === undefined ? null : readStoredCV(id, raw, this.context)
  }

  async save(cv: CV): Promise<void> {
    await this.write((store) => {
      store.put(cv)
    })
  }

  async delete(id: string): Promise<CV | null> {
    let previous: Promise<unknown> = Promise.resolve(undefined)
    await this.write((store) => {
      previous = requestResult<unknown>(store.get(id))
      // A failed request also fails the transaction, and `write` rejects for it.
      previous.catch(() => undefined)
      store.delete(id)
    })
    const raw = await previous
    return raw === undefined ? null : readStoredCV(id, raw, this.context)
  }

  /** Runs the requests in one read-write transaction and resolves when it is committed. */
  private async write(requests: (store: IDBObjectStore) => void): Promise<void> {
    // Strict durability: `complete` fires after the data is written to disk.
    const transaction = this.database.transaction(CV_STORE, 'readwrite', { durability: 'strict' })
    const done = committed(transaction)
    try {
      requests(transaction.objectStore(CV_STORE))
    } catch (error) {
      done.catch(() => undefined)
      throw error
    }
    await done
  }
}
