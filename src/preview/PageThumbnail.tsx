import { FileText } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { CV, PaperSize } from '~/cv'
import type { PdfReader } from '~/preview/pdf-pages'
import type { TaskQueue } from '~/preview/task-queue'
import { useFirstPagePicture } from '~/preview/use-first-page-picture'
import { useInView } from '~/preview/use-in-view'
import type { CVRenderer } from '~/render'

/** Width × height of each paper size, so the box has the page shape before the picture is ready (no layout jump). */
const PAGE_ASPECT: Record<PaperSize, string> = {
  a4: '210 / 297',
  letter: '216 / 279',
}

/** Sharp enough for a thumbnail of about 240 CSS pixels on a 2x screen. */
const THUMBNAIL_PIXEL_WIDTH = 480

export type PageThumbnailProps = {
  cv: CV
  /** The picture is made again only when this value changes. */
  version: unknown
  renderer: CVRenderer
  reader: PdfReader
  /** One queue for all thumbnails of a screen: they render one at a time. */
  queue: TaskQueue
  /** The frame of the box (border, shadow, corners). */
  frameClass: string
}

/**
 * Page 1 of the CV as a small picture. It renders only while it is near the
 * visible part of the page. It is decorative: the caller gives the text name.
 */
export function PageThumbnail({ cv, version, renderer, reader, queue, frameClass }: PageThumbnailProps) {
  const [boxRef, visible] = useInView<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { picture, failed } = useFirstPagePicture(cv, {
    version,
    renderer,
    reader,
    queue,
    pixelWidth: THUMBNAIL_PIXEL_WIDTH,
    visible,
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
      style={{ aspectRatio: PAGE_ASPECT[cv.paperSize] ?? PAGE_ASPECT.a4 }}
      className={`relative w-full overflow-hidden bg-white ${frameClass}`}
    >
      <canvas ref={canvasRef} className={picture ? 'block h-full w-full' : 'hidden'} />
      {picture ? null : (
        <div className="absolute inset-0 flex items-center justify-center text-[#6b7584]">
          <FileText className={`size-8 ${failed ? '' : 'animate-pulse motion-reduce:animate-none'}`} />
        </div>
      )}
    </div>
  )
}
