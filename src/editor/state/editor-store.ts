import { Store } from '@tanstack/store'
import { touchCV, type CV, type IdFactory } from '~/cv'
import type { Clock, CVChangeFeed, Timers } from '~/session-ports'
import type { CVConditionalWriter, CVReader, CVWriter } from '~/storage'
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
   * After a conflict, the other version cannot be opened here: the CV was
   * deleted, or a newer version of CraftCV saved it. Nothing was overwritten;
   * the autosave stays stopped.
   */
  | { kind: 'unavailable' }

/** The status kinds in which changes of this session are not stored (the page warns before it closes). */
export function hasUnsavedProblem(status: SaveStatus): boolean {
  return status.kind === 'failed' || status.kind === 'conflict' || status.kind === 'unavailable'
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
 * save failed); the user can choose again. `unavailable`: the other version
 * cannot be opened here and nothing was written.
 */
export type ConflictResult = 'kept-mine' | 'opened-other' | 'conflict' | 'unavailable'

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

export type EditorRepository = Pick<CVReader, 'get'> & Pick<CVWriter, 'save'> & CVConditionalWriter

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

/** A timestamp after `previous`, so each save gives the stored CV a new `updatedAt`. */
function nextTimestamp(now: string, previous: string): string {
  if (now > previous) return now
  const previousMs = Date.parse(previous)
  return Number.isNaN(previousMs) ? now : new Date(previousMs + 1).toISOString()
}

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

  function enterConflict() {
    inConflict = true
    cancelTimer()
    setStatus({ kind: 'conflict' })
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
    const toSave = touchCV(current, nextTimestamp(clock.now(), storedUpdatedAt))
    try {
      const result = await repository.saveIfUnchanged(toSave, storedUpdatedAt)
      if (result !== 'saved') return enterConflict()
      markStored(current, toSave.updatedAt)
      if (!inConflict) statusAfterSave(current)
    } catch (error) {
      // A change during the save keeps 'pending': its own save tries again.
      if (store.state.cv === current && !inConflict) setStatus({ kind: 'failed', error })
    }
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
      // Keep the change in memory; the user chooses a version first.
      store.setState((state) => ({ ...state, cv: next }))
      return { changed: true, createdIds }
    }
    store.setState(() => ({ cv: next, saveStatus: next === storedCV ? { kind: 'saved' } : { kind: 'pending' } }))
    schedule()
    return { changed: true, createdIds }
  }

  async function onRemoteSave(updatedAt: string) {
    if (inConflict || updatedAt === storedUpdatedAt) return
    // A save of this session is running: its compare-and-save sees the other change.
    if (running) return
    if (store.state.cv !== storedCV) return enterConflict()
    const latest = await repository.get(cvId)
    // Load it only when this session still has no changes and no save.
    if (latest && store.state.cv === storedCV && !running && !inConflict) showStored(latest)
  }

  async function resolveConflict(choice: ConflictChoice): Promise<ConflictResult> {
    if (!inConflict) return 'conflict'
    const latest = await repository.get(cvId)
    if (choice === 'use-saved') {
      if (latest) {
        showStored(latest)
        return 'opened-other'
      }
      // Deleted, or written by a newer version that this app cannot read: never write here.
      setStatus({ kind: 'unavailable' })
      return 'unavailable'
    }
    return keepMine(latest)
  }

  /** Saves this session's CV over the other version, with compare-and-save, so an unreadable record is never overwritten. */
  async function keepMine(latest: CV | null): Promise<ConflictResult> {
    const current = store.state.cv
    const toSave = touchCV(current, nextTimestamp(clock.now(), latest?.updatedAt ?? storedUpdatedAt))
    setStatus({ kind: 'saving' })
    try {
      const result = await repository.saveIfUnchanged(toSave, latest?.updatedAt ?? storedUpdatedAt)
      if (result === 'changed') {
        // With a readable version: another save came in between. Without: a record this app cannot read.
        setStatus(latest ? { kind: 'conflict' } : { kind: 'unavailable' })
        return latest ? 'conflict' : 'unavailable'
      }
      // 'missing': the CV was deleted in another place; the user chose to keep this version.
      if (result === 'missing') await repository.save(toSave)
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
        if (notice.cvId === cvId) void onRemoteSave(notice.updatedAt)
      })
      // Recovered changes (or changes from before a reconnect) are saved as after an edit.
      if (store.state.cv !== storedCV && !inConflict && timer === null && !running) schedule()
      return disconnect
    },
    dispose: disconnect,
  }
}
