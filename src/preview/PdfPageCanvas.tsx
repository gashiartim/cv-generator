import { useEffect, useRef } from 'react'
import type { PdfPages } from '~/preview/pdf-pages'

type PdfPageCanvasProps = {
  pages: Pick<PdfPages, 'rasterizePage'>
  /** 1-based. */
  pageNumber: number
  pageCount: number
  /** CSS pixels. */
  width: number
}

/**
 * One PDF page on a canvas. The new picture replaces the old one only when it
 * is ready, so the previous page stays visible during an update.
 */
export function PdfPageCanvas({ pages, pageNumber, pageCount, width }: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (width <= 0) return
    let current = true
    const pixelWidth = Math.round(width * (window.devicePixelRatio || 1))
    pages.rasterizePage(pageNumber, pixelWidth).then(
      (picture) => {
        const canvas = canvasRef.current
        if (!current || !canvas) return
        canvas.width = picture.width
        canvas.height = picture.height
        canvas.getContext('2d')?.drawImage(picture, 0, 0)
      },
      () => {
        // A newer PDF replaced this one while it was drawing; the newer one draws next.
      },
    )
    return () => {
      current = false
    }
  }, [pages, pageNumber, width])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Page ${pageNumber} of ${pageCount}`}
      className="block h-auto w-full bg-white shadow-md ring-1 ring-slate-200 dark:ring-slate-700"
    />
  )
}
