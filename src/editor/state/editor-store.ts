import { Store } from '@tanstack/store'
import { touchCV, type CV, type IdFactory } from '~/cv'
import type { Clock, CVChangeFeed } from '~/editor/state/ports'
import type { CVConditionalWriter, CVReader, CVWriter } from '~/storage'

export type { Clock } from '~/editor/state/ports'

/** The timer functions of the autosave. The default is the global `setTimeout`. */
export type Timers = {
  setTimeout(callback: () => void, delayMs: number): unknown
  clearTimeout(handle: unknown): void
}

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

export interface EditorStore {
  readonly state: EditorStateSource
  edit(change: CVChange): EditResult
  /** Saves now when the CV has changes that are not stored. Resolves when the save is done. */
  flush(): Promise<void>
  /** After a conflict: save this session's CV over the other one, or load the saved CV and drop this session's changes. */
  resolveConflict(choice: ConflictChoice): Promise<void>
  /** Stops the autosave timer and the change feed. Call `flush` first to keep the last changes. */
  dispose(): void
}

export type EditorRepository = Pick<CVReader, 'get'> & Pick<CVWriter, 'save'> & CVConditionalWriter

export type EditorStoreOptions = {
  cv: CV
  repository: EditorRepository
  clock: Clock
  newId: IdFactory
  changes: CVChangeFeed
  autosaveDelayMs?: number
  timers?: Timers
}

/** The autosave waits this long after the last change. */
export const AUTOSAVE_DELAY_MS = 800

const globalTimers: Timers = {
  setTimeout: (callback, delayMs) => globalThis.setTimeout(callback, delayMs),
  clearTimeout: (handle) => globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
}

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
  autosaveDelayMs = AUTOSAVE_DELAY_MS,
  timers = globalTimers,
}: EditorStoreOptions): EditorStore {
  const cvId = cv.id
  const store = new Store<EditorState>({ cv, saveStatus: { kind: 'saved' } })
  /** The CV (by reference) that is in the repository, and its stored `updatedAt`. */
  let storedCV = cv
  let storedUpdatedAt = cv.updatedAt
  let timer: unknown = null
  let running: Promise<void> | null = null
  let inConflict = false

  const setStatus = (saveStatus: SaveStatus) => store.setState((state) => ({ ...state, saveStatus }))

  function cancelTimer() {
    if (timer === null) return
    timers.clearTimeout(timer)
    timer = null
  }

  function schedule() {
    cancelTimer()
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

  async function resolveConflict(choice: ConflictChoice): Promise<void> {
    if (!inConflict) return
    const latest = choice === 'use-saved' ? await repository.get(cvId) : null
    if (latest) return showStored(latest)
    // Keep mine (or the other version was deleted): save this session's CV over it.
    const current = store.state.cv
    const toSave = touchCV(current, nextTimestamp(clock.now(), storedUpdatedAt))
    setStatus({ kind: 'saving' })
    try {
      await repository.save(toSave)
      inConflict = false
      markStored(current, toSave.updatedAt)
      statusAfterSave(current)
    } catch {
      // Still nothing is overwritten: the user can choose again.
      setStatus({ kind: 'conflict' })
    }
  }

  const unsubscribe = changes.subscribe((notice) => {
    if (notice.cvId === cvId) void onRemoteSave(notice.updatedAt)
  })

  return {
    state: store,
    edit,
    flush,
    resolveConflict,
    dispose() {
      cancelTimer()
      unsubscribe()
    },
  }
}
