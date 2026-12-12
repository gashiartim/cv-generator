import type { PdfReader } from '~/preview/pdf-pages'
import type { CVRenderer } from '~/render'

/** Calls `load` one time, on first use. A failed load is tried again on the next use. */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let promise: Promise<T> | null = null
  return () => {
    promise ??= load().catch((error: unknown) => {
      promise = null
      throw error
    })
    return promise
  }
}

/** A CVRenderer that loads the real renderer (and its PDF library) on the first render. */
export function createLazyRenderer(load: () => Promise<CVRenderer>): CVRenderer {
  const get = once(load)
  return { render: async (cv) => (await get()).render(cv) }
}

/** A PdfReader that loads the real reader on the first open. */
export function createLazyReader(load: () => Promise<PdfReader>): PdfReader {
  const get = once(load)
  return { open: async (bytes) => (await get()).open(bytes) }
}
