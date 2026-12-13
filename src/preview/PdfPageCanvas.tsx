import { useEffect, useRef, useState } from 'react'
import type { PdfPages } from '~/preview/pdf-pages'

type PdfPageCanvasProps = {
  pages: Pick<PdfPages, 'rasterizePage'>
  /** 1-based. */
  pageNumber: number
  pageCount: number
  /** CSS pixels. */
  width: number
  /** The id of the text that says what the page pictures show (their text alternative). */
  descriptionId?: string
}

/**
 * One PDF page on a canvas. The new picture replaces the old one only when it
 * is ready, so the previous page stays visible during an update. A drawing that
 * is no longer needed (new PDF, new width, unmount) is cancelled.
 */
export function PdfPageCanvas({ pages, pageNumber, pageCount, width, descriptionId }: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (width <= 0) return
    const controller = new AbortController()
    const pixelWidth = Math.round(width * (window.devicePixelRatio || 1))
    pages.rasterizePage(pageNumber, pixelWidth, controller.signal).then(
      (picture) => {
        const canvas = canvasRef.current
        if (controller.signal.aborted || !canvas) return
        canvas.width = picture.width
        canvas.height = picture.height
        canvas.getContext('2d')?.drawImage(picture, 0, 0)
        setError(null)
      },
      (reason: unknown) => {
        // A cancelled drawing is expected: a newer one replaces it.
        if (controller.signal.aborted) return
        // The detail is for developers; the user gets a plain message.
        console.error(reason)
        setError('Try again after the next change, or reload the page.')
      },
    )
    return () => controller.abort()
  }, [pages, pageNumber, width])

  return (
    <div>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Page ${pageNumber} of ${pageCount}`}
        aria-describedby={descriptionId}
        className="block h-auto w-full bg-white shadow-md ring-1 ring-slate-200 dark:ring-slate-700"
      />
      {error ? (
        <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">
          Page {pageNumber} could not be drawn. {error}
        </p>
      ) : null}
    </div>
  )
}
