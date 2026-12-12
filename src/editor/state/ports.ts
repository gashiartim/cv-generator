/**
 * What the editor state needs from the outside world. The app edge
 * (`src/app/browser-services.ts`) builds the browser implementations; tests
 * pass fakes. No browser global is used behind these types in `src/editor`.
 */

/** The time source. */
export type Clock = {
  /** The current time as an ISO 8601 timestamp. */
  now(): string
}

/** A saved change of one CV, told to the other editor sessions (other tabs). */
export type CVChangeNotice = {
  cvId: string
  /** The `updatedAt` of the saved CV. */
  updatedAt: string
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
}

/** The saves that are still running after an editor closed, so a new editor of the same CV waits for them. */
export interface SaveTracker {
  track(cvId: string, save: Promise<void>): void
  /** Resolves when all tracked saves of the CV are done (also when they failed). */
  settled(cvId: string): Promise<void>
}
