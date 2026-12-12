import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useDocumentServices } from '~/app/app-services'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { useCVDocument, type CVDocument } from '~/preview'

const RenderedDocumentContext = createContext<CVDocument | null>(null)

/**
 * Renders the CV of the editor one time for all readers: the Preview, and
 * later the hints (page count). It stays mounted when the Preview is hidden
 * (the Edit tab on a small screen), so the page count is always known.
 */
export function RenderedDocumentProvider({ children }: { children: ReactNode }) {
  const cv = useCVSelector((current) => current)
  const { renderer, reader } = useDocumentServices()
  const { pages, updating, error } = useCVDocument(cv, renderer, reader)
  const document = useMemo(() => ({ pages, updating, error }), [pages, updating, error])
  return <RenderedDocumentContext.Provider value={document}>{children}</RenderedDocumentContext.Provider>
}

export function useRenderedDocument(): CVDocument {
  const document = useContext(RenderedDocumentContext)
  if (!document) throw new Error('useRenderedDocument needs a RenderedDocumentProvider')
  return document
}

/** The page count of the last rendered PDF, or null before the first render. */
export function usePageCount(): number | null {
  return useRenderedDocument().pages?.pageCount ?? null
}
