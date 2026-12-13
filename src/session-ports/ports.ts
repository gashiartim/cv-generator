/**
 * What an editor session (and later the CV list) needs from the outside
 * world: time, timers, the change feed, the page lifecycle, the save tracker.
 * A neutral module: `src/app` builds the browser implementations
 * (`browser-services.ts`), `src/editor` uses them, and neither imports the
 * other for these types. No browser global is used here.
 */

/** The time source. */
export type Clock = {
  /** The current time as an ISO 8601 timestamp. */
  now(): string
}

/** The user's calendar: the date of a time in the user's time zone (not the UTC date). */
export type LocalCalendar = {
  /** The local date of an ISO 8601 timestamp, as "YYYY-MM-DD". */
  localDate(timestamp: string): string
}

/** The timer functions (the autosave delay, the reopen deadline). */
export type Timers = {
  setTimeout(callback: () => void, delayMs: number): unknown
  clearTimeout(handle: unknown): void
}

/** A saved change of one CV, told to the other editor sessions (other tabs). */
export type CVChangeNotice = {
  cvId: string
  /** The `updatedAt` of the saved CV. */
  updatedAt: string
  /** The CV was deleted (`updatedAt` is then the one of the deleted CV). */
  deleted?: true
}

/**
 * Tells the editor sessions (in this tab and in other tabs) that a CV was
 * saved. The session that saved gets its own notice too and ignores it: the
 * `updatedAt` is the one it stored.
 */
export interface CVChangeFeed {
  publish(notice: CVChangeNotice): void
  /** Returns the function that stops the subscription. */
  subscribe(listener: (notice: CVChangeNotice) => void): () => void
}

/** The page lifecycle: the moment to save before the page can be closed. */
export interface PageLifecycle {
  /** Calls `callback` when the page is hidden or closed. Returns the function that stops it. */
  onHide(callback: () => void): () => void
  /**
   * Asks the browser to warn before the page closes while `active()` is true
   * (for example while changes cannot be saved). Returns the function that stops it.
   */
  blockClose(active: () => boolean): () => void
}

/** The saves that are still running after an editor closed, so a new editor of the same CV waits for them. */
export interface SaveTracker {
  track(cvId: string, save: Promise<void>): void
  /** Resolves when all tracked saves of the CV are done (also when they failed). */
  settled(cvId: string): Promise<void>
}
