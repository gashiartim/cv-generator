import { hasSameContent, type CV } from '~/cv'
import type { PendingEdit, PendingEditStore, StoredPendingEdit } from '~/storage'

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
  /**
   * Recovers the most recently written pending edit of the CV that is not
   * stored yet (other ones stay for the next editor). Pending edits whose
   * content is already stored are removed.
   */
  recover(stored: CV): RecoveredEdit | null
  /**
   * Writes the unsaved changes ahead (synchronous). They carry the recovered
   * pending edit, so after a successful write that one is removed (only when
   * it was not written again since then). False when the storage refuses
   * them; the editor goes on, and the recovered pending edit stays.
   */
  keep(edit: UnsavedEdit): boolean
  /**
   * The session has no unsaved changes, or they cannot be recovered (the CV
   * is gone): removes its own pending edit, and the one it recovered when
   * that one was not written again since then.
   */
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
 * stored, `recover` when the editor opens. A session writes and removes only
 * its own pending edit (one per session), so it never destroys the unsaved
 * changes of another session.
 *
 * The rule that keeps no stale pending edit: a pending edit stays only while
 * no newer pending edit and no save carries its content. A session carries
 * the edit it recovered, so its own write (`keep`) and its save (`release`)
 * remove the recovered one, with a revision check, so a live tab that wrote
 * it again keeps its newer changes. Each step is synchronous, so a page that
 * ends between two steps leaves either the old edit or the new one, never a
 * carried one next to its carrier. (Table test: `pending-edit.test.ts`.)
 */
export function createPendingEditJournal({ pendingEdits, cvId, writer }: PendingEditJournalOptions): PendingEditJournal {
  /** True while this session may have a pending edit in the store. */
  let holds = false
  /** The pending edit of an earlier session that this session opened with. */
  let recovered: StoredPendingEdit | null = null

  /** Removes the recovered pending edit, but not when its session wrote it again (a live tab). */
  function dropRecovered() {
    if (recovered) pendingEdits.remove(cvId, recovered.writer, recovered.revision)
    recovered = null
  }

  return {
    recover(stored) {
      let chosen: RecoveredEdit | null = null
      for (const pending of pendingEdits.list(cvId)) {
        const edit = recoverEdit(stored, pending)
        // Already stored: nothing to recover.
        if (!edit) pendingEdits.remove(cvId, pending.writer, pending.revision)
        else if (!chosen) {
          chosen = edit
          recovered = pending
        }
      }
      return chosen
    },
    keep(edit) {
      const kept = pendingEdits.write({ ...edit, writer })
      holds ||= kept
      // The new pending edit carries the recovered one.
      if (kept) dropRecovered()
      return kept
    },
    release() {
      if (holds) pendingEdits.remove(cvId, writer)
      holds = false
      dropRecovered()
    },
  }
}
