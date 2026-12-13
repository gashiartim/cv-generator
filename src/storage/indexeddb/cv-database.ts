/** The IndexedDB database of CraftCV and its schema. */

export const CV_DATABASE_NAME = 'craftcv'
/** One record per CV. The key is the CV id (`keyPath: 'id'`). */
export const CV_STORE = 'cvs'

/**
 * The schema steps, in order: step N upgrades version N to N + 1. To change
 * the schema, append a step. Do not change an old step.
 */
const UPGRADES: ReadonlyArray<(database: IDBDatabase) => void> = [
  (database) => database.createObjectStore(CV_STORE, { keyPath: 'id' }),
]

export const CV_DATABASE_VERSION = UPGRADES.length

/**
 * Starts a time limit and returns a function that cancels it. It calls
 * `onExpire` when the time is over. The edge gives one that uses `setTimeout`.
 */
export type Deadline = (onExpire: () => void) => () => void

export type OpenCVDatabaseOptions = {
  name?: string
  /**
   * The limit for the open. Without one, the open can wait forever (for
   * example when an older tab keeps its connection, or on a WebKit bug).
   */
  deadline?: Deadline
}

/** The database did not open within the deadline. */
export class CVDatabaseTimeoutError extends Error {
  constructor() {
    super('The CV database did not open in time. Close the other tabs of the app and try again.')
    this.name = 'CVDatabaseTimeoutError'
  }
}

/**
 * Opens (and creates or upgrades) the CV database. The factory is injected:
 * pass `indexedDB` in the browser and a fake factory in tests.
 */
export function openCVDatabase(
  factory: IDBFactory,
  { name = CV_DATABASE_NAME, deadline }: OpenCVDatabaseOptions = {},
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let settled = false
    const request = factory.open(name, CV_DATABASE_VERSION)
    const cancelDeadline = deadline?.(() => {
      if (settled) return
      settled = true
      reject(new CVDatabaseTimeoutError())
    })
    const settle = () => {
      settled = true
      cancelDeadline?.()
    }

    request.onupgradeneeded = (event) => {
      for (const step of UPGRADES.slice(event.oldVersion)) step(request.result)
    }
    request.onsuccess = () => {
      const database = request.result
      if (settled) {
        // The deadline is over and the caller has an error: do not keep the connection.
        database.close()
        return
      }
      settle()
      // A newer version of the app in a different tab wants to upgrade: let it.
      database.onversionchange = () => database.close()
      resolve(database)
    }
    // On `blocked`, wait: the other tabs close their connection on `versionchange`.
    // The deadline stops the wait when they do not.
    request.onerror = () => {
      if (settled) return
      settle()
      reject(request.error ?? new Error('Cannot open the CV database'))
    }
  })
}
