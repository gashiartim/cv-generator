/** A task that stops when its signal aborts. */
export type QueuedTask<T> = (signal: AbortSignal) => Promise<T>

/**
 * Runs tasks one at a time, in the order they come. A task whose signal
 * aborted before its turn is not started (its promise rejects). The
 * thumbnails of a screen (CV list, template gallery) use one queue, so they
 * render one PDF at a time.
 */
export interface TaskQueue {
  run<T>(task: QueuedTask<T>, signal: AbortSignal): Promise<T>
}

function abortError(signal: AbortSignal): unknown {
  return signal.reason ?? new Error('The task was cancelled')
}

export function createTaskQueue(): TaskQueue {
  let last: Promise<unknown> = Promise.resolve()
  return {
    run(task, signal) {
      const result = last.then(() => (signal.aborted ? Promise.reject(abortError(signal)) : task(signal)))
      // The next task waits for this one, also when it fails.
      last = result.catch(() => undefined)
      return result
    },
  }
}
