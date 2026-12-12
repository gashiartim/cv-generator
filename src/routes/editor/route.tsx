import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { createId } from '~/cv'
import { EditorServicesProvider, type EditorServices } from '~/editor/services/editor-services'
import type { Clock } from '~/editor/state/editor-store'
import { StatusMessage } from '~/editor/ui/StatusMessage'
import { primaryButtonClass } from '~/editor/ui/styles'
import { useAsync } from '~/editor/ui/use-async'
import { browserPdfReader, browserRenderer } from '~/preview/browser-adapters'
import { downloadPdf } from '~/preview/download-pdf'
import { startBrowserStorage, type BrowserStorage } from '~/storage'
import { generateSEO, seoPresets } from '~/utils/seo'

/**
 * The app edge of the editor: it makes the browser implementations (IndexedDB
 * storage, the PDF renderer and reader, the download, the clock) and passes
 * them to the editor. The storage starts in the browser only (after mount),
 * never on the server.
 */
export const Route = createFileRoute('/editor')({
  head: () => ({
    meta: [...generateSEO({ ...seoPresets.editor, url: '/editor' }), { name: 'robots', content: 'noindex' }],
  }),
  component: EditorLayout,
})

/** One storage start per page load, for all editor routes. A failed start is tried again. */
let started: Promise<BrowserStorage> | null = null
function openBrowserStorage(): Promise<BrowserStorage> {
  started ??= startBrowserStorage().catch((error: unknown) => {
    started = null
    throw error
  })
  return started
}

const systemClock: Clock = { now: () => new Date().toISOString() }

function EditorLayout() {
  const [attempt, setAttempt] = useState(0)
  const storage = useAsync(openBrowserStorage, [attempt])

  const services = useMemo<EditorServices | null>(
    () =>
      storage.status === 'ready'
        ? {
            repository: storage.value.repository,
            legacyMove: storage.value.legacyMove,
            renderer: browserRenderer,
            reader: browserPdfReader,
            savePdf: downloadPdf,
            clock: systemClock,
            newId: createId,
            locale: navigator.language,
          }
        : null,
    [storage],
  )

  if (storage.status === 'failed') {
    return (
      <StatusMessage tone="error" title="CraftCV cannot open its storage in this browser">
        <p>
          CraftCV keeps your CVs in this browser. A private window or blocked site data can prevent this. Your data is
          not changed.
        </p>
        <button type="button" className={`${primaryButtonClass} mt-4`} onClick={() => setAttempt((value) => value + 1)}>
          Try again
        </button>
      </StatusMessage>
    )
  }
  if (!services) return <StatusMessage tone="loading" title="Opening your CV…" />
  return (
    <EditorServicesProvider services={services}>
      <Outlet />
    </EditorServicesProvider>
  )
}
