import type { CVChangeFeed, CVChangeNotice } from '~/session-ports/ports'

/** A CVChangeFeed inside one page. The browser feed adds the other tabs to it. */
export function createLocalChangeFeed(): CVChangeFeed & { deliver(notice: CVChangeNotice): void } {
  const listeners = new Set<(notice: CVChangeNotice) => void>()
  const deliver = (notice: CVChangeNotice) => {
    for (const listener of [...listeners]) listener(notice)
  }
  return {
    publish: deliver,
    deliver,
    subscribe(listener) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}
