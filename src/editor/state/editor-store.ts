import { Store } from '@tanstack/store'
import { hasSameContent, laterTimestamp, touchCV, type CV, type IdFactory } from '~/cv'
import type { Clock, CVChangeFeed, CVChangeNotice, Timers } from '~/session-ports'
import type { CVConditionalWriter, CVCreator, CVReader, CVRecordIds } from '~/storage'
import type { RecoveredEdit, UnsavedEdit } from '~/editor/state/pending-edit-journal'

export type { Clock, Timers } from '~/session-ports'

export type SaveStatus =
  /** The stored CV is the current CV. */
  | { kind: 'saved' }
  /** There are changes that the autosave has not stored yet. */
  | { kind: 'pending' }
  | { kind: 'saving' }
  /** The last save failed. The next change or `flush` tries again. */
  | { kind: 'failed'; error: unknown }
  /**
   * Another session (for example another tab) saved this CV after this
   * session loaded it, and this session has changes too. The autosave stops
   * until the user chooses a version (`resolveConflict`). Nothing is overwritten.
   */
  | { kind: 'conflict' }
  /**
   * The CV was deleted in another place while this session had unsaved
   * changes. Nothing is stored; the autosave stays stopped. The changes stay
   * in memory while the editor is open: `keep-mine` stores the CV again.
   */
  | { kind: 'unavailable' }
  /**
   * A newer version of CraftCV saved this CV: this app cannot read it, and
   * never writes over it. The autosave stays stopped; the way out is the CV
   * list, or a reload (which loads the newer version of the app).
   */
  | { kind: 'newer-version' }
  /**
   * The CV was deleted in another place (another tab, the CV list) while this
   * session had no unsaved changes. Nothing is lost; the autosave stays
   * stopped. A change here then gives `unavailable` (the user can store it
   * again with `keep-mine`); a restore of the CV (undo) opens it again.
   */
  | { kind: 'deleted' }

/** The status kinds in which changes of this session are not stored (the page warns before it closes). */
export function hasUnsavedProblem(status: SaveStatus): boolean {
  return ['failed', 'conflict', 'unavailable', 'newer-version'].includes(status.kind)
}

/**
 * True when unsaved changes in this status are written ahead as a pending
 * edit (when the page is hidden). Not while the CV is deleted (`deleted`,
 * `unavailable`): no editor can recover a pending edit of a deleted CV, and
 * no content of a deleted CV stays in the browser. The changes stay in
 * memory while the editor is open (the page warns before it closes), so
 * "Keep my version" can still store the CV again. A CV of a newer version
 * still exists, so its pending edit stays for that version of the app.
 */
export function keepsPendingEdit(status: SaveStatus): boolean {
  return status.kind !== 'deleted' && status.kind !== 'unavailable'
}

export type EditorState = {
  cv: CV
  saveStatus: SaveStatus
}

/**
 * One change to the CV: a pure function of the `~/cv` module. The store gives
 * it the id factory, so callers never bind `newId` themselves.
 */
export type CVChange = (cv: CV, newId: IdFactory) => CV

export type EditResult = {
  /** False when the change gave the same CV. */
  changed: boolean
  /** The ids that the change made, in order (for example the id of a new entry). */
  createdIds: string[]
}

/** The read side, in the shape that `useSelector` of TanStack Store accepts. */
export type EditorStateSource = Pick<Store<EditorState>, 'get' | 'subscribe'>

export type ConflictChoice = 'keep-mine' | 'use-saved'

/**
 * What `resolveConflict` did. `kept-mine`: this session's CV is saved.
 * `opened-other`: the saved CV is open and this session's changes are
 * dropped. `conflict`: nothing changed (another save came in between, or the
 * save failed); the user can choose again. `unavailable`: the CV was deleted
 * and nothing was written. `newer-version`: a newer version of CraftCV saved
 * the CV, and nothing was written.
 */
export type ConflictResult = 'kept-mine' | 'opened-other' | 'conflict' | 'unavailable' | 'newer-version'

export interface EditorStore {
  readonly state: EditorStateSource
  /** Applies one change. After `dispose` (or while disconnected) nothing changes and nothing is saved. */
  edit(change: CVChange): EditResult
  /** Saves now when the CV has changes that are not stored. Resolves when the save is done. */
  flush(): Promise<void>
  /**
   * After a conflict: `keep-mine` saves this session's CV over the other
   * version (never over a version that this app cannot read); `use-saved`
   * loads the saved CV and drops this session's changes, and never writes.
   */
  resolveConflict(choice: ConflictChoice): Promise<ConflictResult>
  /** The changes that are not stored yet (also in a conflict), or null when the stored CV is the current CV. */
  unsavedEdit(): UnsavedEdit | null
  /**
   * Starts the session: listens to the change feed and accepts edits.
   * Returns the function that ends it (stops the timer and the feed; edits
   * after that change nothing). It can connect again (React StrictMode).
   */
  connect(): () => void
  /** Ends the session, as the function from `connect` does. Call `flush` first to keep the last changes. */
  dispose(): void
}

export type EditorRepository = Pick<CVReader, 'get'> & CVCreator & CVConditionalWriter & CVRecordIds

export type EditorStoreOptions = {
  cv: CV
  repository: EditorRepository
  clock: Clock
  newId: IdFactory
  changes: CVChangeFeed
  timers: Timers
  autosaveDelayMs?: number
  /**
   * Changes of an earlier page that were not stored (`recoverEdit`). The
   * session opens with them as unsaved changes, or in a conflict.
   */
  recovered?: RecoveredEdit | null
}

/** The autosave waits this long after the last change. */
export const AUTOSAVE_DELAY_MS = 800

/**
 * The editor state: the current CV and its save status. Each change goes
 * through `edit`. The store saves the CV a short time after the last change
 * (debounce), only when the CV reference changed, one save at a time. Each
 * save is a compare-and-save on `updatedAt`: a CV that another session saved
 * in between is never overwritten without the user's choice. A session with
 * no unsaved changes loads the CV again when another session saves it.
 */
export function createEditorStore({
  cv,
  repository,
  clock,
  newId,
  changes,
  timers,
  autosaveDelayMs = AUTOSAVE_DELAY_MS,
  recovered = null,
}: EditorStoreOptions): EditorStore {
  const cvId = cv.id
  const store = new Store<EditorState>({
    cv: recovered?.cv ?? cv,
    saveStatus: recovered ? { kind: recovered.conflict ? 'conflict' : 'pending' } : { kind: 'saved' },
  })
  /** The CV (by reference) that is in the repository, and its stored `updatedAt`. */
  let storedCV = cv
  let storedUpdatedAt = cv.updatedAt
  let timer: unknown = null
  let running: Promise<void> | null = null
  /** The conflict resolution that runs (one at a time: a second click gets the same result). */
  let resolving: Promise<ConflictResult> | null = null
  let inConflict = recovered?.conflict ?? false
  /** True after the session ended (dispose, or the function from `connect`). */
  let closed = false
  let unsubscribe: (() => void) | null = null

  const setStatus = (saveStatus: SaveStatus) => store.setState((state) => ({ ...state, saveStatus }))

  function cancelTimer() {
    if (timer === null) return
    timers.clearTimeout(timer)
    timer = null
  }

  function schedule() {
    cancelTimer()
    // An ended session does not wait: it stores what is left now.
    if (closed) return void flush()
    timer = timers.setTimeout(() => {
      timer = null
      void flush()
    }, autosaveDelayMs)
  }

  /**
   * Stops the autosave until the user chooses a version. `unavailable`: the
   * CV was deleted and this session has changes. `deleted`: the CV was
   * deleted and this session has no changes. `newer-version`: the stored CV
   * cannot be read here.
   */
  function enterConflict(kind: 'conflict' | 'unavailable' | 'deleted' | 'newer-version' = 'conflict') {
    inConflict = true
    cancelTimer()
    setStatus({ kind })
  }

  function markStored(saved: CV, updatedAt: string) {
    storedCV = saved
    storedUpdatedAt = updatedAt
    changes.publish({ cvId, updatedAt })
  }

  /** Shows a CV from the repository as the current CV, with no unsaved changes. */
  function showStored(loaded: CV) {
    storedCV = loaded
    storedUpdatedAt = loaded.updatedAt
    inConflict = false
    store.setState(() => ({ cv: loaded, saveStatus: { kind: 'saved' } }))
  }

  function statusAfterSave(saved: CV) {
    if (store.state.cv === saved) setStatus({ kind: 'saved' })
    else if (timer === null) schedule()
  }

  async function saveCurrent(): Promise<void> {
    const current = store.state.cv
    if (current === storedCV || inConflict) return
    setStatus({ kind: 'saving' })
    const toSave = touchCV(current, laterTimestamp(clock.now(), storedUpdatedAt))
    try {
      const result = await repository.saveIfUnchanged(toSave, storedUpdatedAt)
      if (result === 'missing') return enterConflict('unavailable')
      if (result === 'changed') return baseOnSameContent(current, await repository.get(cvId))
      markStored(current, toSave.updatedAt)
      if (!inConflict) statusAfterSave(current)
    } catch (error) {
      // A change during the save keeps 'pending': its own save tries again.
      if (store.state.cv === current && !inConflict) setStatus({ kind: 'failed', error })
    }
  }

  /**
   * Another version is stored, and this session has changes (`current`).
   * When the stored version has the same content (for example two tabs
   * recovered the same pending edit, or the save of a closed page came
   * through), it becomes the base of this session: no conflict. Else a
   * conflict. A session that is already in a conflict stays as it is.
   */
  function baseOnSameContent(current: CV, stored: CV | null) {
    if (inConflict) return
    if (!stored || !hasSameContent(stored, current)) return enterConflict()
    storedCV = current
    storedUpdatedAt = stored.updatedAt
    statusAfterSave(current)
  }

  async function flush(): Promise<void> {
    cancelTimer()
    while (running) await running
    if (store.state.cv === storedCV || inConflict) return
    running = saveCurrent()
    try {
      await running
    } finally {
      running = null
    }
  }

  function edit(change: CVChange): EditResult {
    const createdIds: string[] = []
    const trackedNewId: IdFactory = () => {
      const id = newId()
      createdIds.push(id)
      return id
    }
    if (closed) return { changed: false, createdIds: [] }
    const current = store.state.cv
    const next = change(current, trackedNewId)
    if (next === current) return { changed: false, createdIds: [] }
    if (inConflict) {
      // Keep the change in memory; the user chooses a version first. A change to a deleted CV is not stored.
      store.setState((state) => ({
        cv: next,
        saveStatus: state.saveStatus.kind === 'deleted' ? { kind: 'unavailable' } : state.saveStatus,
      }))
      return { changed: true, createdIds }
    }
    store.setState(() => ({ cv: next, saveStatus: next === storedCV ? { kind: 'saved' } : { kind: 'pending' } }))
    schedule()
    return { changed: true, createdIds }
  }

  async function onRemoteSave({ updatedAt, deleted }: CVChangeNotice) {
    if (store.state.saveStatus.kind === 'deleted' && !deleted) return reopenRestored()
    if (inConflict) return
    // A save of this session is running: its compare-and-save sees the other change.
    if (running) return
    // Deleted: with changes, they are not stored (unavailable); with none, nothing is lost and the user is told.
    if (deleted) return enterConflict(store.state.cv !== storedCV ? 'unavailable' : 'deleted')
    if (updatedAt === storedUpdatedAt) return
    if (store.state.cv !== storedCV) return compareWithRemote(store.state.cv)
    const latest = await repository.get(cvId)
    // Load it only when this session still has no changes and no save.
    if (latest && store.state.cv === storedCV && !running && !inConflict) showStored(latest)
  }

  /** Another session saved this CV while this session has changes: a conflict, unless both have the same content. */
  async function compareWithRemote(current: CV) {
    let stored: CV | null = null
    try {
      stored = await repository.get(cvId)
    } catch {
      // It cannot be read now: a conflict (the safe side, the user chooses).
    }
    // A save of this session started meanwhile: its compare-and-save sees the other version.
    if (running) return
    baseOnSameContent(current, stored)
  }

  /** The deleted CV is stored again (an undo in the CV list): open it, as this session has no changes. */
  async function reopenRestored() {
    const latest = await repository.get(cvId)
    if (latest && store.state.saveStatus.kind === 'deleted') showStored(latest)
  }

  function resolveConflict(choice: ConflictChoice): Promise<ConflictResult> {
    resolving ??= resolveOnce(choice).finally(() => {
      resolving = null
    })
    return resolving
  }

  async function resolveOnce(choice: ConflictChoice): Promise<ConflictResult> {
    if (!inConflict) return 'conflict'
    if (choice === 'keep-mine') setStatus({ kind: 'saving' })
    let latest: CV | null
    try {
      latest = await repository.get(cvId)
    } catch {
      // Nothing is changed: the user can choose again.
      setStatus({ kind: 'conflict' })
      return 'conflict'
    }
    if (choice === 'use-saved') {
      if (latest) {
        showStored(latest)
        return 'opened-other'
      }
      // Deleted, or written by a newer version that this app cannot read: never write here.
      return unreadable()
    }
    return keepMine(latest)
  }

  /** There is no readable stored CV: it was deleted, or a newer version of CraftCV wrote it. Writes nothing. */
  async function unreadable(): Promise<'unavailable' | 'newer-version' | 'conflict'> {
    let exists: boolean
    try {
      exists = (await repository.recordIds()).includes(cvId)
    } catch {
      setStatus({ kind: 'conflict' })
      return 'conflict'
    }
    const kind = exists ? 'newer-version' : 'unavailable'
    setStatus({ kind })
    return kind
  }

  /**
   * Saves this session's CV over the other version, with compare-and-save, so
   * an unreadable record is never overwritten. A deleted CV is stored again
   * with insert only, so a CV that an undo or an import stored in between is
   * never replaced.
   */
  async function keepMine(latest: CV | null): Promise<ConflictResult> {
    const current = store.state.cv
    const toSave = touchCV(current, laterTimestamp(clock.now(), latest?.updatedAt ?? storedUpdatedAt))
    try {
      const result = await repository.saveIfUnchanged(toSave, latest?.updatedAt ?? storedUpdatedAt)
      if (result === 'changed') {
        // With a readable version: another save came in between. Without: a record this app cannot read.
        setStatus(latest ? { kind: 'conflict' } : { kind: 'newer-version' })
        return latest ? 'conflict' : 'newer-version'
      }
      // 'missing': the CV was deleted in another place; the user chose to keep this version.
      if (result === 'missing' && (await repository.create(toSave)) === 'exists') {
        setStatus({ kind: 'conflict' })
        return 'conflict'
      }
      inConflict = false
      markStored(current, toSave.updatedAt)
      statusAfterSave(current)
      return 'kept-mine'
    } catch {
      // Nothing is overwritten: the user can choose again.
      setStatus({ kind: 'conflict' })
      return 'conflict'
    }
  }

  function disconnect() {
    closed = true
    cancelTimer()
    unsubscribe?.()
    unsubscribe = null
  }

  return {
    state: store,
    edit,
    flush,
    resolveConflict,
    unsavedEdit: () => (store.state.cv === storedCV ? null : { cv: store.state.cv, baseUpdatedAt: storedUpdatedAt }),
    connect() {
      closed = false
      unsubscribe?.()
      unsubscribe = changes.subscribe((notice) => {
        if (notice.cvId === cvId) void onRemoteSave(notice)
      })
      // Recovered changes (or changes from before a reconnect) are saved as after an edit.
      if (store.state.cv !== storedCV && !inConflict && timer === null && !running) schedule()
      return disconnect
    },
    dispose: disconnect,
  }
}
