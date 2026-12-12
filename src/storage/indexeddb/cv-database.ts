/** The IndexedDB database of CraftCV and its schema. */

export const CV_DATABASE_NAME = 'craftcv'
/** Increase together with a new step in `upgrade`. Do not change an old step. */
export const CV_DATABASE_VERSION = 1
/** One record per CV. The key is the CV id (`keyPath: 'id'`). */
export const CV_STORE = 'cvs'

function upgrade(database: IDBDatabase, oldVersion: number): void {
  if (oldVersion < 1) database.createObjectStore(CV_STORE, { keyPath: 'id' })
}

/**
 * Opens (and creates or upgrades) the CV database. The factory is injected:
 * pass `indexedDB` in the browser and a fake factory in tests.
 */
export function openCVDatabase(factory: IDBFactory, name: string = CV_DATABASE_NAME): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(name, CV_DATABASE_VERSION)
    request.onupgradeneeded = (event) => upgrade(request.result, event.oldVersion)
    request.onsuccess = () => {
      const database = request.result
      // A newer version of the app in a different tab wants to upgrade: let it.
      database.onversionchange = () => database.close()
      resolve(database)
    }
    // On `blocked`, wait: the other tabs close their connection on `versionchange`.
    request.onerror = () => reject(request.error ?? new Error('Cannot open the CV database'))
  })
}
