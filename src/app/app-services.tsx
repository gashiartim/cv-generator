import { createContext, useContext, type ReactNode } from 'react'
import type { IdFactory } from '~/cv'
import type { Clock, CVChangeFeed, PageLifecycle, SaveTracker } from '~/editor/state/ports'
import type { PdfReader, SavePdf } from '~/preview'
import type { CVRenderer, TemplateCatalog } from '~/render'
import type { CVRepository, LegacyCVMoveResult, PersistentStorageResult } from '~/storage'

/**
 * The services that the app edge makes (`browser-services.ts`) and that any
 * route can use (the editor, later the CV list). Each consumer uses the hook
 * of the part it needs, not the whole set.
 */

/** Saved CVs. */
export type StorageServices = {
  repository: CVRepository
  /** What happened to the CV of the old version of the app on this start. */
  legacyMove: LegacyCVMoveResult
}

/** CV → PDF pages (the Preview, thumbnails). */
export type DocumentServices = {
  renderer: CVRenderer
  reader: PdfReader
}

/** The templates that the user can select (the gallery). */
export type TemplateServices = {
  templates: TemplateCatalog
}

/** Gives a PDF file to the user. */
export type DownloadServices = {
  savePdf: SavePdf
}

/** What an editor session needs besides storage. */
export type SessionServices = {
  clock: Clock
  newId: IdFactory
  /** The browser locale. It selects the default paper size of a new CV. */
  locale: string
  changes: CVChangeFeed
  pageLifecycle: PageLifecycle
  saveTracker: SaveTracker
}

export type AppServices = StorageServices & DocumentServices & DownloadServices & SessionServices & TemplateServices &
  PersistenceServices

const AppServicesContext = createContext<AppServices | null>(null)

export function AppServicesProvider({ services, children }: { services: AppServices; children: ReactNode }) {
  return <AppServicesContext.Provider value={services}>{children}</AppServicesContext.Provider>
}

function useAppServices(): AppServices {
  const services = useContext(AppServicesContext)
  if (!services) throw new Error('The app services are missing: mount the route inside BrowserServicesBoundary')
  return services
}

export function useStorageServices(): StorageServices {
  const { repository, legacyMove } = useAppServices()
  return { repository, legacyMove }
}

export function useDocumentServices(): DocumentServices {
  const { renderer, reader } = useAppServices()
  return { renderer, reader }
}

export function useDownloadServices(): DownloadServices & Pick<DocumentServices, 'renderer'> {
  const { renderer, savePdf } = useAppServices()
  return { renderer, savePdf }
}

export function useSessionServices(): SessionServices {
  const { clock, newId, locale, changes, pageLifecycle, saveTracker } = useAppServices()
  return { clock, newId, locale, changes, pageLifecycle, saveTracker }
}

export function useTemplateServices(): TemplateServices {
  const { templates } = useAppServices()
  return { templates }
}

/**
 * Asks the browser to keep the saved CVs (ADR 0001). A separate step from the
 * storage start, because some browsers show a permission prompt: only a
 * screen where the user has created or opened a CV calls it
 * (`useRequestPersistentStorage`).
 */
export type PersistenceServices = {
  requestPersistentStorage: () => Promise<PersistentStorageResult>
}

export function usePersistenceServices(): PersistenceServices {
  const { requestPersistentStorage } = useAppServices()
  return { requestPersistentStorage }
}
