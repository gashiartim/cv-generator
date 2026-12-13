import type { CV } from '~/cv'
import { PageThumbnail } from '~/preview/PageThumbnail'
import type { PdfReader } from '~/preview/pdf-pages'
import type { TaskQueue } from '~/preview/task-queue'
import type { CVRenderer } from '~/render'

type CVThumbnailProps = {
  /** A saved CV. */
  cv: CV
  renderer: CVRenderer
  reader: PdfReader
  /** One queue for all thumbnails of a screen: they render one at a time. */
  queue: TaskQueue
}

/**
 * A small picture of page 1 of a saved CV. It renders again only when the CV
 * is saved again (new `updatedAt`), not each time the list is read again.
 */
export function CVThumbnail({ cv, renderer, reader, queue }: CVThumbnailProps) {
  return (
    <PageThumbnail
      cv={cv}
      version={`${cv.id}@${cv.updatedAt}`}
      renderer={renderer}
      reader={reader}
      queue={queue}
      frameClass="rounded-sm shadow-sm ring-1 ring-slate-200 dark:ring-slate-700"
    />
  )
}
