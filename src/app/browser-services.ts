import { createId } from '~/cv'
import type { AppServices } from '~/app/app-services'
import { createLocalChangeFeed } from '~/editor/state/local-change-feed'
import type { Clock, CVChangeFeed, CVChangeNotice, PageLifecycle } from '~/editor/state/ports'
import { createSaveTracker } from '~/editor/state/save-tracker'
import { browserPdfReader, browserRenderer, downloadPdf } from '~/preview'
import { createLazyTemplateCatalog } from '~/render'
import {
  requestBrowserPersistentStorage,
  startBrowserStorage,
  type BrowserStorage,
  type PersistentStorageResult,
} from '~/storage'

/**
 * The app edge: the browser implementations of the app services. Use it in
 * the browser only (after mount), never in a loader or in server code.
 */

/** One storage start per page load, for all routes. A failed start is tried again on the next call. */
let started: Promise<BrowserStorage> | null = null
export function openBrowserStorage(): Promise<BrowserStorage> {
  started ??= startBrowserStorage().catch((error: unknown) => {
    started = null
    throw error
  })
  return started
}

const systemClock: Clock = { now: () => new Date().toISOString() }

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
}

let pageServices: Omit<AppServices, 'repository' | 'legacyMove'> | null = null

/** The services of this page. The parts with no storage are made one time per page. */
export function createBrowserServices(storage: BrowserStorage): AppServices {
  pageServices ??= {
    renderer: browserRenderer,
    reader: browserPdfReader,
    savePdf: downloadPdf,
    clock: systemClock,
    newId: createId,
    locale: navigator.language,
    changes: createBrowserChangeFeed(),
    pageLifecycle: browserPageLifecycle,
    saveTracker: createSaveTracker(),
    templates: createLazyTemplateCatalog(),
    requestPersistentStorage: requestPersistentStorageOnce,
  }
  return { ...pageServices, repository: storage.repository, legacyMove: storage.legacyMove }
}

/** One request for persistent storage per page load, made by the first caller (a CV opened). */
let persistence: Promise<PersistentStorageResult> | null = null
function requestPersistentStorageOnce(): Promise<PersistentStorageResult> {
  persistence ??= requestBrowserPersistentStorage()
  return persistence
}
