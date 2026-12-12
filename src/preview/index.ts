/**
 * The public entry point of the Preview module. Other modules import from
 * `~/preview` only. Nothing here loads a PDF library: the browser adapters
 * load them with dynamic imports.
 */
export { CVPreview } from '~/preview/CVPreview'
export { DownloadPdfButton, type SavePdf } from '~/preview/DownloadPdfButton'
export { useCVDocument, PREVIEW_DELAY_MS, type CVDocument } from '~/preview/use-cv-document'
export type { PdfPages, PdfReader } from '~/preview/pdf-pages'
export { browserPdfReader, browserRenderer } from '~/preview/browser-adapters'
export { downloadPdf } from '~/preview/download-pdf'
export { TemplateThumbnail } from '~/preview/TemplateThumbnail'
export { createSerialRenderer } from '~/preview/serial-renderer'
export { CVThumbnail } from '~/preview/CVThumbnail'
export { createTaskQueue, type TaskQueue } from '~/preview/task-queue'
