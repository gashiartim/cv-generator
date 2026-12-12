import { useEffect, useState } from 'react'
import type { CV, PaperSize } from '~/cv'
import type { PdfReader } from '~/preview/pdf-pages'
import { PdfPageCanvas } from '~/preview/PdfPageCanvas'
import { useDebouncedValue } from '~/preview/use-debounced-value'
import { useElementWidth } from '~/preview/use-element-width'
import { useInView } from '~/preview/use-in-view'
import { usePdfPages } from '~/preview/use-pdf-pages'
import { useRenderedPdf } from '~/preview/use-rendered-pdf'
import type { CVRenderer } from '~/render'

/** Thumbnails update later than the Preview: there can be many, and they are small. */
export const THUMBNAIL_DELAY_MS = 1200

/** Width / height of each paper size, so the space is right before the picture is drawn (no layout jump). */
const PAGE_ASPECT: Record<PaperSize, string> = { a4: '210 / 297', letter: '8.5 / 11' }

type TemplateThumbnailProps = {
  /** The CV to show, with the template of this thumbnail. */
  cv: CV
  /** Use one `createSerialRenderer` for all thumbnails, so they render one at a time. */
  renderer: CVRenderer
  reader: PdfReader
  delayMs?: number
}

/** The last value while the element was visible: a hidden thumbnail does not render again. */
function useValueWhileVisible<T>(value: T, visible: boolean): T | null {
  const [shown, setShown] = useState<T | null>(null)
  useEffect(() => {
    if (visible) setShown(value)
  }, [value, visible])
  return shown
}

function FirstPage({ cv, renderer, reader, width }: Omit<TemplateThumbnailProps, 'delayMs'> & { width: number }) {
  const rendered = useRenderedPdf(cv, renderer)
  const { pages, error } = usePdfPages(rendered.bytes, reader)
  if (rendered.error ?? error) {
    return <p className="p-2 text-xs text-red-700">The picture could not be drawn.</p>
  }
  return pages ? <PdfPageCanvas pages={pages} pageNumber={1} pageCount={pages.pageCount} width={width} /> : null
}

/**
 * Page 1 of the CV as a small picture. It renders only when it is visible, a
 * short time after the last change. The previous picture stays during an
 * update. The picture is decorative: the caller gives the text name.
 */
export function TemplateThumbnail({ cv, renderer, reader, delayMs = THUMBNAIL_DELAY_MS }: TemplateThumbnailProps) {
  const [viewRef, visible] = useInView<HTMLDivElement>()
  const [widthRef, width] = useElementWidth<HTMLDivElement>()
  const debounced = useDebouncedValue(cv, delayMs)
  const shown = useValueWhileVisible(debounced, visible)

  return (
    <div
      ref={viewRef}
      aria-hidden
      style={{ aspectRatio: PAGE_ASPECT[cv.paperSize] ?? PAGE_ASPECT.a4 }}
      className="w-full overflow-hidden bg-white"
    >
      <div ref={widthRef} className="w-full">
        {shown && width > 0 ? <FirstPage cv={shown} renderer={renderer} reader={reader} width={width} /> : null}
      </div>
    </div>
  )
}
