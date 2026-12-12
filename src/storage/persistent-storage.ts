/** The part of the StorageManager API that the request uses. In the browser, this is the StorageManager of `navigator`. */
export type PersistentStorageManager = Partial<Pick<StorageManager, 'persist' | 'persisted'>>

export type PersistentStorageResult =
  /** The browser keeps the data until the user deletes it. */
  | 'persisted'
  /** The browser can delete the data when it needs space. */
  | 'not-persisted'
  /** The browser has no StorageManager API, or the request failed. */
  | 'unsupported'

/**
 * Asks the browser to keep the app data (ADR 0001: the browser can delete
 * local data). It asks only when the data is not persistent yet, because
 * some browsers show a prompt. Never throws.
 */
export async function requestPersistentStorage(
  manager: PersistentStorageManager | undefined,
): Promise<PersistentStorageResult> {
  if (!manager || typeof manager.persist !== 'function') return 'unsupported'
  try {
    if (typeof manager.persisted === 'function' && (await manager.persisted())) return 'persisted'
    return (await manager.persist()) ? 'persisted' : 'not-persisted'
  } catch {
    return 'unsupported'
  }
}
