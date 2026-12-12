import type { SaveTracker } from '~/session-ports/ports'

/** A SaveTracker in memory, one for the page. */
export function createSaveTracker(): SaveTracker {
  const pending = new Map<string, Promise<void>>()
  return {
    track(cvId, save) {
      const previous = pending.get(cvId) ?? Promise.resolve()
      const all = Promise.all([previous, save.catch(() => undefined)]).then(() => undefined)
      pending.set(cvId, all)
      void all.then(() => {
        if (pending.get(cvId) === all) pending.delete(cvId)
      })
    },
    settled: (cvId) => pending.get(cvId) ?? Promise.resolve(),
  }
}
