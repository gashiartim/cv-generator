import { hasSameContent } from '~/backup'
import type { CV } from '~/cv'
import type { PendingEdit, PendingEditStore } from '~/storage'

/** The changes of this session that are not stored: the CV and the stored `updatedAt` they start from. */
export type UnsavedEdit = Pick<PendingEdit, 'cv' | 'baseUpdatedAt'>

/**
 * A pending edit that the next editor opens with. `conflict: false`: it
 * starts from the stored version, so the autosave stores it. `conflict:
 * true`: the stored CV changed after it (another tab, or a save that came
 * through); the user chooses a version, as in each conflict.
 */
export type RecoveredEdit = { cv: CV; conflict: boolean }

/**
 * The compare rules of a save, for a pending edit and the stored CV:
 * - none, or another CV: nothing to recover;
 * - the same content as the stored CV (the save came through): nothing to recover;
 * - it starts from the stored version: open it as unsaved changes;
 * - else: a conflict. A recovered edit never replaces a newer stored CV without the user's choice.
 */
export function recoverEdit(stored: CV, pending: PendingEdit | null): RecoveredEdit | null {
  if (!pending || pending.cv.id !== stored.id) return null
  if (hasSameContent(pending.cv, stored)) return null
  return { cv: pending.cv, conflict: pending.baseUpdatedAt !== stored.updatedAt }
}

export interface PendingEditJournal {
  /** Reads the pending edit of the CV. An edit that is no longer needed is removed. */
  recover(stored: CV): RecoveredEdit | null
  /** Writes the unsaved changes ahead (synchronous). False when the storage refuses them; the editor goes on. */
  keep(edit: UnsavedEdit): boolean
  /** The session has no unsaved changes: removes the pending edit that it wrote or recovered. */
  release(): void
}

export type PendingEditJournalOptions = {
  pendingEdits: PendingEditStore
  cvId: string
  /** The id of this editor session. */
  writer: string
}

/**
 * The write-ahead of one editor session: `keep` when the page is hidden (the
 * async save can be stopped by the unload), `release` after the changes are
 * stored, `recover` when the editor opens.
 */
export function createPendingEditJournal({ pendingEdits, cvId, writer }: PendingEditJournalOptions): PendingEditJournal {
  const writers = new Set([writer])
  /** True while this session may have a pending edit in the store. */
  let holds = false

  return {
    recover(stored) {
      const pending = pendingEdits.read(cvId)
      if (!pending) return null
      // This session now owns it: its save removes it.
      writers.add(pending.writer)
      holds = true
      const recovered = recoverEdit(stored, pending)
      if (!recovered) this.release()
      return recovered
    },
    keep(edit) {
      const kept = pendingEdits.write({ ...edit, writer })
      holds ||= kept
      return kept
    },
    release() {
      if (!holds) return
      holds = false
      pendingEdits.remove(cvId, writers)
    },
  }
}
