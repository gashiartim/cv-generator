import type { CVRenderer } from '~/render'

/**
 * A CVRenderer that runs one render at a time, in call order. For many small
 * renders (template thumbnails), so they do not all run at the same time.
 * A failed render does not stop the next one.
 */
export function createSerialRenderer(renderer: CVRenderer): CVRenderer {
  let last: Promise<unknown> = Promise.resolve()
  return {
    render(cv) {
      const result = last.then(() => renderer.render(cv))
      last = result.catch(() => undefined)
      return result
    },
  }
}
