import type { IdFactory } from '~/cv'
import type { PhotoCodec } from '~/photo-port'
import type { Clock, CVChangeFeed, LocalCalendar, PageLifecycle, SaveTracker, Timers } from '~/session-ports'
import type { PdfReader, SavePdf } from '~/preview'
import type { CVRenderer, TemplateCatalog } from '~/render'
import type { CVRepository, LegacyCVMoveResult, PendingEditStore, PersistentStorageResult } from '~/storage'
import { useAppServices } from '~/app/app-services-context'

/**
 * The services that the app edge makes (`browser-services.ts`) and that any
 * route can use. They are split by need: each consumer uses the hooks of the
 * parts it uses, never the whole set. `AppServices` is their intersection;
 * only the edge and the test services build it.
 */

/** Saved CVs. */
export type RepositoryServices = {
  repository: CVRepository
}

/** What happened to the CV of the old version of the app on this start. */
export type LegacyMoveServices = {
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

/** The current time. */
export type ClockServices = {
  clock: Clock
}

/** The local date of a time (for example the date in a Backup file name). */
export type CalendarServices = {
  calendar: LocalCalendar
}

/** The timers (the autosave, the reopen deadline). */
export type TimerServices = {
  timers: Timers
}

/** New ids for CVs, sections, entries and bullets. */
export type IdServices = {
  newId: IdFactory
}

/** The browser locale. It selects the default paper size of a new CV and the date format. */
export type LocaleServices = {
  locale: string
}

/** What code that makes a new CV needs (the start choices, the import). */
export type NewCVServices = ClockServices & IdServices & LocaleServices

/** Saved and deleted CVs, told to the other sessions in this tab and in other tabs. */
export type ChangeFeedServices = {
  changes: CVChangeFeed
}

/** The page hide and the close guard of an editor session. */
export type PageLifecycleServices = {
  pageLifecycle: PageLifecycle
}

/** The saves of closed editor sessions, so a quick reopen loads the last version. */
export type SaveTrackerServices = {
  saveTracker: SaveTracker
}

/** The unsaved changes that an editor writes ahead when the page is hidden (synchronous; it survives the unload). */
export type PendingEditServices = {
  pendingEdits: PendingEditStore
}

/** Image work for the photo of the contact details (read, resize, encode), in the browser. */
export type PhotoServices = {
  photoCodec: PhotoCodec
}

/** Gives a Backup file (JSON text) to the user: a download in the browser. */
export type BackupServices = {
  saveBackupFile: (text: string, fileName: string) => void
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

export type AppServices = RepositoryServices &
  LegacyMoveServices &
  DocumentServices &
  DownloadServices &
  TemplateServices &
  ClockServices &
  CalendarServices &
  TimerServices &
  IdServices &
  LocaleServices &
  ChangeFeedServices &
  PageLifecycleServices &
  SaveTrackerServices &
  PendingEditServices &
  PhotoServices &
  BackupServices &
  PersistenceServices

export function useRepositoryServices(): RepositoryServices {
  const { repository } = useAppServices()
  return { repository }
}

export function useLegacyMoveServices(): LegacyMoveServices {
  const { legacyMove } = useAppServices()
  return { legacyMove }
}

export function useDocumentServices(): DocumentServices {
  const { renderer, reader } = useAppServices()
  return { renderer, reader }
}

export function useDownloadServices(): DownloadServices & Pick<DocumentServices, 'renderer'> {
  const { renderer, savePdf } = useAppServices()
  return { renderer, savePdf }
}

export function useTemplateServices(): TemplateServices {
  const { templates } = useAppServices()
  return { templates }
}

export function useClockServices(): ClockServices {
  const { clock } = useAppServices()
  return { clock }
}

export function useCalendarServices(): CalendarServices {
  const { calendar } = useAppServices()
  return { calendar }
}

export function useTimerServices(): TimerServices {
  const { timers } = useAppServices()
  return { timers }
}

export function useIdServices(): IdServices {
  const { newId } = useAppServices()
  return { newId }
}

export function useLocaleServices(): LocaleServices {
  const { locale } = useAppServices()
  return { locale }
}

export function useNewCVServices(): NewCVServices {
  const { clock, newId, locale } = useAppServices()
  return { clock, newId, locale }
}

export function useChangeFeedServices(): ChangeFeedServices {
  const { changes } = useAppServices()
  return { changes }
}

export function usePageLifecycleServices(): PageLifecycleServices {
  const { pageLifecycle } = useAppServices()
  return { pageLifecycle }
}

export function useSaveTrackerServices(): SaveTrackerServices {
  const { saveTracker } = useAppServices()
  return { saveTracker }
}

export function usePendingEditServices(): PendingEditServices {
  const { pendingEdits } = useAppServices()
  return { pendingEdits }
}

export function usePhotoServices(): PhotoServices {
  const { photoCodec } = useAppServices()
  return { photoCodec }
}

export function useBackupServices(): BackupServices {
  const { saveBackupFile } = useAppServices()
  return { saveBackupFile }
}

export function usePersistenceServices(): PersistenceServices {
  const { requestPersistentStorage } = useAppServices()
  return { requestPersistentStorage }
}

export { AppServicesProvider } from '~/app/app-services-context'

/** Asks the browser to keep the saved CVs when the screen mounts. Screen modules import it from here, the one entry of the app edge. */
export { useRequestPersistentStorage } from '~/app/use-request-persistent-storage'

/** Analytics (cookieless counts of fixed names). Screen modules import it from here, the one entry of the app edge. */
export { useAnalytics } from '~/app/analytics'
