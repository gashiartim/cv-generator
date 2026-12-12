import type { PdfBytes } from '~/render'

/** The pages of one opened PDF. */
export interface PdfPages {
  readonly pageCount: number
  /**
   * Draws one page (1-based) at this width in device pixels, on a new canvas.
   * The caller copies it to the visible canvas, so the old picture stays until the new one is ready.
   * When `signal` aborts, the drawing stops and the promise rejects.
   */
  rasterizePage(pageNumber: number, pixelWidth: number, signal: AbortSignal): Promise<HTMLCanvasElement>
  /** Frees the document. A rasterize call in progress then fails. */
  destroy(): void
}

/** Opens PDF bytes for drawing. The Preview depends on this interface, not on pdf.js. */
export interface PdfReader {
  open(bytes: PdfBytes): Promise<PdfPages>
}
