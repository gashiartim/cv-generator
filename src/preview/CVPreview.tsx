import type { CV } from '~/cv'
import { PdfPageCanvas } from '~/preview/PdfPageCanvas'
import type { PdfReader } from '~/preview/pdf-pages'
import { useDebouncedValue } from '~/preview/use-debounced-value'
import { useElementWidth } from '~/preview/use-element-width'
import { usePdfPages } from '~/preview/use-pdf-pages'
import { useRenderedPdf } from '~/preview/use-rendered-pdf'
import type { CVRenderer } from '~/render'

/** ADR 0002: a short delay between the last change and the preview update. */
export const PREVIEW_DELAY_MS = 300

type CVPreviewProps = {
  cv: CV
  renderer: CVRenderer
  reader: PdfReader
  delayMs?: number
}

function pageCountText(count: number): string {
  return count === 1 ? '1 page' : `${count} pages`
}

/**
 * The Preview: the real PDF pages of the CV, drawn on canvases, and the page
 * count. It updates a short time after the last change and keeps the previous
 * pages visible during the update.
 */
export function CVPreview({ cv, renderer, reader, delayMs = PREVIEW_DELAY_MS }: CVPreviewProps) {
  const debouncedCV = useDebouncedValue(cv, delayMs)
  const rendered = useRenderedPdf(debouncedCV, renderer)
  const { pages, error: openError } = usePdfPages(rendered.bytes, reader)
  const [pagesRef, width] = useElementWidth<HTMLDivElement>()

  const updating = cv !== debouncedCV || rendered.rendering
  const error = rendered.error ?? openError

  return (
    <section aria-label="Preview" className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
        <p aria-live="polite">{pages ? pageCountText(pages.pageCount) : 'Preparing preview…'}</p>
        {updating && pages ? <p className="text-slate-400">Updating…</p> : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          The preview could not be drawn: {error.message}
        </p>
      ) : null}
      <div ref={pagesRef} className="flex flex-col gap-4">
        {pages
          ? Array.from({ length: pages.pageCount }, (_, index) => (
              <PdfPageCanvas
                key={index}
                pages={pages}
                pageNumber={index + 1}
                pageCount={pages.pageCount}
                width={width}
              />
            ))
          : null}
      </div>
    </section>
  )
}
