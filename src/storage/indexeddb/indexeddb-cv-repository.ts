import { keepLaterBackupTime, type CV } from '~/cv'
import type { ConditionalSaveResult, CreateResult, CVRepository } from '~/storage/cv-repository'
import { CV_STORE } from '~/storage/indexeddb/cv-database'
import { compareForList } from '~/storage/list-order'
import { readStoredCV, type StoredCVContext } from '~/storage/stored-cv'

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

/**
 * Resolves when the transaction is committed, rejects with an Error when it
 * fails or is aborted. On a request error that bubbles to the transaction,
 * `transaction.error` is often still null, so the request error comes first.
 */
function committed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    const fail = (event: Event) => {
      const target = event.target as Partial<IDBRequest> | null
      reject(target?.error ?? transaction.error ?? new Error('The CV transaction was aborted'))
    }
    transaction.oncomplete = () => resolve()
    transaction.onerror = fail
    transaction.onabort = fail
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

  async recordIds(): Promise<string[]> {
    const store = this.database.transaction(CV_STORE, 'readonly').objectStore(CV_STORE)
    const keys = await requestResult(store.getAllKeys())
    return keys.filter((key): key is string => typeof key === 'string')
  }

  async save(cv: CV): Promise<void> {
    await this.write((store) => {
      store.put(cv)
    })
  }

  async saveIfUnchanged(cv: CV, expectedUpdatedAt: string): Promise<ConditionalSaveResult> {
    let result: ConditionalSaveResult = 'missing'
    await this.write((store) => {
      // The read and the write are in the same transaction: no other write comes between them.
      const request = store.get(cv.id)
      request.onsuccess = () => {
        const raw: unknown = request.result
        if (raw === undefined) return
        const stored = readStoredCV(cv.id, raw, this.context)
        if (!stored || stored.updatedAt !== expectedUpdatedAt) {
          result = 'changed'
          return
        }
        store.put(keepLaterBackupTime(cv, stored))
        result = 'saved'
      }
    })
    return result
  }

  async create(cv: CV): Promise<CreateResult> {
    let result: CreateResult = 'created'
    await this.write((store) => {
      const request = store.add(cv)
      request.onerror = (event) => {
        if (request.error?.name !== 'ConstraintError') return
        // The id is taken: keep the stored record and let the transaction commit.
        event.preventDefault()
        event.stopPropagation()
        result = 'exists'
      }
    })
    return result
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
