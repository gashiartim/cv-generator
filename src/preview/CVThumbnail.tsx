import { FileText } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { CV, PaperSize } from '~/cv'
import type { PdfReader } from '~/preview/pdf-pages'
import type { TaskQueue } from '~/preview/task-queue'
import { useFirstPagePicture } from '~/preview/use-first-page-picture'
import { useSeenInView } from '~/preview/use-seen-in-view'
import type { CVRenderer } from '~/render'

/** Width × height of each paper size, so the box has the page shape before the picture is ready (no layout jump). */
const PAGE_ASPECT: Record<PaperSize, string> = {
  a4: '210 / 297',
  letter: '216 / 279',
}

/** Sharp enough for a thumbnail of about 240 CSS pixels on a 2x screen. */
const THUMBNAIL_PIXEL_WIDTH = 480

type CVThumbnailProps = {
  cv: CV
  renderer: CVRenderer
  reader: PdfReader
  /** One queue for all thumbnails of a screen: they render one at a time. */
  queue: TaskQueue
}

/**
 * A small picture of page 1 of the CV. It renders only when it comes near the
 * visible part of the page, and again only when the CV is saved again. It is
 * decorative: the CV name next to it identifies the CV.
 */
export function CVThumbnail({ cv, renderer, reader, queue }: CVThumbnailProps) {
  const [boxRef, inView] = useSeenInView<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { picture, failed } = useFirstPagePicture(cv, {
    renderer,
    reader,
    queue,
    pixelWidth: THUMBNAIL_PIXEL_WIDTH,
    enabled: inView,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !picture) return
    canvas.width = picture.width
    canvas.height = picture.height
    canvas.getContext('2d')?.drawImage(picture, 0, 0)
  }, [picture])

  return (
    <div
      ref={boxRef}
      aria-hidden
      data-testid="cv-thumbnail"
      data-state={picture ? 'drawn' : failed ? 'failed' : 'waiting'}
      style={{ aspectRatio: PAGE_ASPECT[cv.paperSize] }}
      className="relative w-full overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700"
    >
      <canvas ref={canvasRef} className={picture ? 'block h-full w-full' : 'hidden'} />
      {picture ? null : (
        <div className="absolute inset-0 flex items-center justify-center text-slate-400">
          <FileText className={`size-8 ${failed ? '' : 'animate-pulse motion-reduce:animate-none'}`} />
        </div>
      )}
    </div>
  )
}
