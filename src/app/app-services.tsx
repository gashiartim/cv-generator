import { createContext, useContext, type ReactNode } from 'react'
import type { IdFactory } from '~/cv'
import type { PhotoCodec } from '~/photo-port'
import type { Clock, CVChangeFeed, PageLifecycle, SaveTracker, Timers } from '~/session-ports'
import type { PdfReader, SavePdf } from '~/preview'
import type { CVRenderer, TemplateCatalog } from '~/render'
import type { CVRepository, LegacyCVMoveResult } from '~/storage'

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
  /** The timers of the autosave and of the reopen deadline. */
  timers: Timers
  newId: IdFactory
  /** The browser locale. It selects the default paper size of a new CV. */
  locale: string
  changes: CVChangeFeed
  pageLifecycle: PageLifecycle
  saveTracker: SaveTracker
}

/** Image work for the photo of the contact details (read, resize, encode), in the browser. */
export type PhotoServices = {
  photoCodec: PhotoCodec
}

export type AppServices = StorageServices &
  DocumentServices &
  DownloadServices &
  SessionServices &
  TemplateServices &
  PhotoServices &
  BackupServices

/** Gives a Backup file (JSON text) to the user: a download in the browser. */
export type BackupServices = {
  saveBackupFile: (text: string, fileName: string) => void
}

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
  const { clock, timers, newId, locale, changes, pageLifecycle, saveTracker } = useAppServices()
  return { clock, timers, newId, locale, changes, pageLifecycle, saveTracker }
}

export function useTemplateServices(): TemplateServices {
  const { templates } = useAppServices()
  return { templates }
}

export function usePhotoServices(): PhotoServices {
  const { photoCodec } = useAppServices()
  return { photoCodec }
}

export function useBackupServices(): BackupServices {
  const { saveBackupFile } = useAppServices()
  return { saveBackupFile }
}
