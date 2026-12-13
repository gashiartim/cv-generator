import type { Timers } from '~/session-ports'
import type { Removal } from '~/ui/removal/removal'

/**
 * The state and timing of the "Undo" message, with no React and no browser.
 *
 * Rules:
 * - Latest only: a new delete replaces the message of the one before (no
 *   undo history, spec #1). Each removal can be restored one time only.
 * - Time: with `durationMs: null` the message has no time limit; it stays
 *   until `dismiss`, the next `show` or the host closes it (WCAG 2.2.1: a
 *   user action, not a time limit, ends it). With a number, the message
 *   closes after that time; the time stops while the message is held
 *   (pointer over it or focus in it) and starts again from the full
 *   duration when the last hold ends.
 * - When the restore fails (`false` or a rejection), the message changes to
 *   "could not be restored", with the same time rules.
 */

/** No time limit, or a time limit with the timers that measure it. */
export type UndoTiming = { durationMs: null } | { durationMs: number; timers: Timers }

export type UndoNotice =
  /** After a delete: "<noun> deleted" with an Undo action. `restoring` while the restore runs. */
  | { kind: 'deleted'; key: number; noun: string; restoring: boolean }
  /** After an undo that did not restore the item. */
  | { kind: 'not-restored'; key: number; noun: string }

export type UndoOutcome = 'restored' | 'not-restored' | 'none'

/** Why the message must stay: the pointer is over it, or the focus is in it. */
export type UndoHold = 'pointer' | 'focus'

export type UndoController = {
  /** The message now, or null. The same object until it changes. */
  notice(): UndoNotice | null
  /** Calls `listener` after each change of `notice()`. Returns the function that stops it. */
  subscribe(listener: () => void): () => void
  /** Shows the message of a new delete (it replaces the message now). */
  show(removal: Removal): void
  /** True when there is a removal that `undo` can restore now. */
  canUndo(): boolean
  /** Restores the removal of the message, one time. 'none' when there is nothing to undo. */
  undo(): Promise<UndoOutcome>
  dismiss(): void
  hold(reason: UndoHold): void
  release(reason: UndoHold): void
  /** Stops the timer (when the host unmounts). `show` starts it again. */
  stop(): void
}

export function createUndoController(timing: UndoTiming): UndoController {
  let notice: UndoNotice | null = null
  let removal: Removal | null = null
  let lastKey = 0
  let timer: unknown = null
  const holds = new Set<UndoHold>()
  const listeners = new Set<() => void>()

  function set(next: UndoNotice | null) {
    notice = next
    for (const listener of listeners) listener()
  }

  function stopTimer() {
    if (timer !== null && timing.durationMs !== null) timing.timers.clearTimeout(timer)
    timer = null
  }

  /** Starts the full time again, when there is a time limit, a message shows, is not held, and no restore runs. */
  function restartTimer() {
    stopTimer()
    if (timing.durationMs === null) return
    if (!notice || holds.size > 0 || (notice.kind === 'deleted' && notice.restoring)) return
    timer = timing.timers.setTimeout(() => {
      timer = null
      close()
    }, timing.durationMs)
  }

  function close() {
    stopTimer()
    removal = null
    if (notice) set(null)
  }

  return {
    notice: () => notice,
    subscribe(listener) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    show(next) {
      removal = next
      set({ kind: 'deleted', key: ++lastKey, noun: next.noun, restoring: false })
      restartTimer()
    },
    canUndo: () => removal !== null && notice?.kind === 'deleted' && !notice.restoring,
    async undo() {
      const shown = notice
      const target = removal
      if (!target || shown?.kind !== 'deleted' || shown.restoring) return 'none'
      removal = null
      set({ ...shown, restoring: true })
      stopTimer()
      let restored: boolean
      try {
        restored = (await target.restore()) === true
      } catch {
        restored = false
      }
      // A newer delete replaced the message meanwhile: keep the newer message.
      if (notice?.key === shown.key) {
        if (restored) close()
        else {
          set({ kind: 'not-restored', key: ++lastKey, noun: shown.noun })
          restartTimer()
        }
      }
      return restored ? 'restored' : 'not-restored'
    },
    dismiss: close,
    hold(reason) {
      holds.add(reason)
      stopTimer()
    },
    release(reason) {
      if (!holds.delete(reason)) return
      restartTimer()
    },
    stop: stopTimer,
  }
}
