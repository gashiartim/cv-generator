import { useEffect, useRef, useState } from 'react'
import type { CV } from '~/cv'
import type { PdfReader } from '~/preview/pdf-pages'
import type { TaskQueue } from '~/preview/task-queue'
import type { CVRenderer } from '~/render'

export type FirstPagePicture = {
  /** The last picture of page 1. It stays while a newer one is made. */
  picture: HTMLCanvasElement | null
  failed: boolean
}

/**
 * Renders the CV, opens the PDF and draws page 1 at `pixelWidth`, as one task
 * of the queue, when `enabled` is true. It does it again only when the CV is
 * saved again (new `updatedAt`). A task that is no longer needed is cancelled.
 */
export function useFirstPagePicture(
  cv: CV,
  { renderer, reader, queue, pixelWidth, enabled }: {
    renderer: CVRenderer
    reader: PdfReader
    queue: TaskQueue
    pixelWidth: number
    enabled: boolean
  },
): FirstPagePicture {
  const [state, setState] = useState<FirstPagePicture>({ picture: null, failed: false })
  const cvRef = useRef(cv)
  cvRef.current = cv
  const version = `${cv.id}@${cv.updatedAt}`

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    queue
      .run(async (signal) => {
        const bytes = await renderer.render(cvRef.current)
        signal.throwIfAborted()
        const pages = await reader.open(bytes)
        try {
          return await pages.rasterizePage(1, pixelWidth, signal)
        } finally {
          pages.destroy()
        }
      }, controller.signal)
      .then(
        (picture) => {
          if (!controller.signal.aborted) setState({ picture, failed: false })
        },
        () => {
          if (!controller.signal.aborted) setState((current) => ({ ...current, failed: true }))
        },
      )
    return () => controller.abort()
  }, [version, enabled, renderer, reader, queue, pixelWidth])

  return state
}
