import { useId } from 'react'
import { PdfPageCanvas } from '~/preview/PdfPageCanvas'
import type { CVDocument } from '~/preview/use-cv-document'
import { useElementWidth } from '~/preview/use-element-width'

type CVPreviewProps = {
  /** The rendered CV, from `useCVDocument`. */
  document: CVDocument
}

function pageCountText(count: number): string {
  return count === 1 ? '1 page' : `${count} pages`
}

/**
 * The Preview: the real PDF pages of the CV, drawn on canvases, and the page
 * count. The previous pages stay visible during an update.
 */
export function CVPreview({ document }: CVPreviewProps) {
  const { pages, updating, error } = document
  const [pagesRef, width] = useElementWidth<HTMLDivElement>()
  const descriptionId = useId()

  return (
    <section aria-label="Preview" className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
        <p aria-live="polite">{pages ? pageCountText(pages.pageCount) : 'Preparing preview…'}</p>
        {updating && pages ? <p className="text-slate-600 dark:text-slate-400">Updating…</p> : null}
      </div>
      <p id={descriptionId} className="sr-only">
        Each picture is one page of the CV as in the downloaded PDF. The text of the pages is in the form.
      </p>
      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          The preview could not be drawn. Try again after the next change, or reload the page.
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
                descriptionId={descriptionId}
              />
            ))
          : null}
      </div>
    </section>
  )
}
