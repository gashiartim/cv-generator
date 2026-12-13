import { createId } from '~/cv'
import type { AppServices } from '~/app/app-services'
import { browserPhotoCodec } from '~/app/browser-photo-codec'
import {
  createLocalCalendar,
  createLocalChangeFeed,
  createSaveTracker,
  type Clock,
  type CVChangeFeed,
  type CVChangeNotice,
  type PageLifecycle,
  type Timers,
} from '~/session-ports'
import { browserPdfReader, browserRenderer } from '~/preview'
import { createLazyTemplateCatalog } from '~/render'
import {
  requestBrowserPersistentStorage,
  startBrowserStorage,
  type BrowserStorage,
  type PersistentStorageResult,
  type StoredCVContext,
} from '~/storage'
import { downloadBackupFile, downloadPdf } from '~/app/browser-download'

/**
 * The app edge: the browser implementations of the app services. Use it in
 * the browser only (after mount), never in a loader or in server code.
 */

const systemClock: Clock = { now: () => new Date().toISOString() }

/** The clock, ids and locale of stored CVs: the same for the repository, the old-CV move and the pending edits. */
function storedCVContext(): StoredCVContext {
  return { now: systemClock.now, newId: createId, locale: navigator.language }
}

/** One storage start per page load, for all routes. A failed start is tried again on the next call. */
let started: Promise<BrowserStorage> | null = null
export function openBrowserStorage(): Promise<BrowserStorage> {
  started ??= startBrowserStorage({ context: storedCVContext() }).catch((error: unknown) => {
    started = null
    throw error
  })
  return started
}

const CHANGE_CHANNEL = 'craftcv:cv-saved'

function isNotice(value: unknown): value is CVChangeNotice {
  const notice = value as Partial<CVChangeNotice> | null
  return typeof notice?.cvId === 'string' && typeof notice.updatedAt === 'string'
}

/** Saved-CV notices for the sessions in this tab and, with BroadcastChannel, in the other tabs. */
function createBrowserChangeFeed(): CVChangeFeed {
  const local = createLocalChangeFeed()
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(CHANGE_CHANNEL) : null
  channel?.addEventListener('message', (event: MessageEvent<unknown>) => {
    if (isNotice(event.data)) local.deliver(event.data)
  })
  return {
    publish(notice) {
      channel?.postMessage(notice)
      local.publish(notice)
    },
    subscribe: local.subscribe,
  }
}

const browserPageLifecycle: PageLifecycle = {
  onHide(callback) {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') callback()
    }
    window.addEventListener('pagehide', callback)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', callback)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  },
  blockClose(active) {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!active()) return
      // The browser shows its own "Leave site?" message.
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  },
}

const browserTimers: Timers = {
  setTimeout: (callback, delayMs) => window.setTimeout(callback, delayMs),
  clearTimeout: (handle) => window.clearTimeout(handle as number),
}

let pageServices: Omit<AppServices, keyof BrowserStorage> | null = null

/** The services of this page. The parts with no storage are made one time per page; the storage parts come from the storage start. */
export function createBrowserServices(storage: BrowserStorage): AppServices {
  pageServices ??= {
    renderer: browserRenderer,
    reader: browserPdfReader,
    savePdf: downloadPdf,
    clock: systemClock,
    calendar: createLocalCalendar(),
    timers: browserTimers,
    newId: createId,
    locale: navigator.language,
    changes: createBrowserChangeFeed(),
    pageLifecycle: browserPageLifecycle,
    saveTracker: createSaveTracker(),
    templates: createLazyTemplateCatalog(),
    photoCodec: browserPhotoCodec,
    saveBackupFile: downloadBackupFile,
    requestPersistentStorage: requestPersistentStorageOnce,
  }
  return { ...pageServices, repository: storage.repository, legacyMove: storage.legacyMove, pendingEdits: storage.pendingEdits }
}

/** One request for persistent storage per page load, made by the first caller (a CV opened). */
let persistence: Promise<PersistentStorageResult> | null = null
function requestPersistentStorageOnce(): Promise<PersistentStorageResult> {
  persistence ??= requestBrowserPersistentStorage()
  return persistence
}
