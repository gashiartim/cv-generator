import { createContext, useContext, type ReactNode } from 'react'
import type { IdFactory } from '~/cv'
import type { Clock } from '~/editor/state/editor-store'
import type { SavePdf } from '~/preview/DownloadPdfButton'
import type { PdfReader } from '~/preview/pdf-pages'
import type { CVRenderer } from '~/render'
import type { CVRepository, LegacyCVMoveResult } from '~/storage'

/**
 * What the editor needs from the outside. The route (the app edge) makes the
 * browser implementations and passes them in; tests pass fakes.
 */
export type EditorServices = {
  repository: CVRepository
  legacyMove: LegacyCVMoveResult
  renderer: CVRenderer
  reader: PdfReader
  savePdf: SavePdf
  clock: Clock
  newId: IdFactory
  /** The browser locale. It selects the default paper size of a new CV. */
  locale: string
}

const EditorServicesContext = createContext<EditorServices | null>(null)

export function EditorServicesProvider({ services, children }: { services: EditorServices; children: ReactNode }) {
  return <EditorServicesContext.Provider value={services}>{children}</EditorServicesContext.Provider>
}

function useEditorServices(): EditorServices {
  const services = useContext(EditorServicesContext)
  if (!services) throw new Error('The editor services are missing: wrap the editor in an EditorServicesProvider')
  return services
}

/** What the Preview needs. */
export function usePreviewServices(): Pick<EditorServices, 'renderer' | 'reader'> {
  const { renderer, reader } = useEditorServices()
  return { renderer, reader }
}

/** What the PDF download needs. */
export function useDownloadServices(): Pick<EditorServices, 'renderer' | 'savePdf'> {
  const { renderer, savePdf } = useEditorServices()
  return { renderer, savePdf }
}

/** What opening and saving a CV needs. */
export function useSessionServices(): Pick<EditorServices, 'repository' | 'legacyMove' | 'clock' | 'newId' | 'locale'> {
  const { repository, legacyMove, clock, newId, locale } = useEditorServices()
  return { repository, legacyMove, clock, newId, locale }
}
