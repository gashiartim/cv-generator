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

const NOTHING_DONE = Symbol('nothing done')

/**
 * Renders the CV, opens the PDF and draws page 1 at `pixelWidth`, as one task
 * of the queue, while `visible` is true. It does it again only when `version`
 * changes (the caller says what a change of the CV is). A task that is no
 * longer needed (new version, not visible, unmount) is cancelled; it runs
 * again when the element is visible again.
 */
export function useFirstPagePicture(
  cv: CV,
  { version, renderer, reader, queue, pixelWidth, visible }: {
    version: unknown
    renderer: CVRenderer
    reader: PdfReader
    queue: TaskQueue
    pixelWidth: number
    visible: boolean
  },
): FirstPagePicture {
  const [state, setState] = useState<FirstPagePicture>({ picture: null, failed: false })
  const cvRef = useRef(cv)
  cvRef.current = cv
  /** The version of the last finished task (drawn or failed). */
  const done = useRef<unknown>(NOTHING_DONE)

  useEffect(() => {
    if (!visible || Object.is(done.current, version)) return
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
          if (controller.signal.aborted) return
          done.current = version
          setState({ picture, failed: false })
        },
        () => {
          if (controller.signal.aborted) return
          done.current = version
          setState((current) => ({ ...current, failed: true }))
        },
      )
    return () => controller.abort()
  }, [version, visible, renderer, reader, queue, pixelWidth])

  return state
}
