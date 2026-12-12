import type { CV } from '~/cv'
import { PageThumbnail } from '~/preview/PageThumbnail'
import type { PdfReader } from '~/preview/pdf-pages'
import type { TaskQueue } from '~/preview/task-queue'
import { useDebouncedValue } from '~/preview/use-debounced-value'
import type { CVRenderer } from '~/render'

/** Thumbnails update later than the Preview: there can be many, and they are small. */
export const THUMBNAIL_DELAY_MS = 1200

type TemplateThumbnailProps = {
  /** The CV that is being edited, with the template of this thumbnail. A new object means a change. */
  cv: CV
  renderer: CVRenderer
  reader: PdfReader
  /** One queue for all thumbnails of a screen: they render one at a time. */
  queue: TaskQueue
  delayMs?: number
}

/**
 * Page 1 of a CV that is being edited, as a small picture. It renders a short
 * time after the last change; the previous picture stays during an update.
 */
export function TemplateThumbnail({ cv, renderer, reader, queue, delayMs = THUMBNAIL_DELAY_MS }: TemplateThumbnailProps) {
  const debounced = useDebouncedValue(cv, delayMs)
  return (
    <PageThumbnail
      cv={debounced}
      version={debounced}
      renderer={renderer}
      reader={reader}
      queue={queue}
      frameClass=""
    />
  )
}
