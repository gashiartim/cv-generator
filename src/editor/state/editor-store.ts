import { Store } from '@tanstack/store'
import { touchCV, type CV, type IdFactory } from '~/cv'
import type { CVWriter } from '~/storage'

/** The time source of the store. Inject it; do not use `Date` here. */
export type Clock = {
  /** The current time as an ISO 8601 timestamp. */
  now(): string
}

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

export interface EditorStore {
  readonly state: EditorStateSource
  edit(change: CVChange): EditResult
  /** Saves now when the CV has changes that are not stored. Resolves when the save is done. */
  flush(): Promise<void>
  /** Stops the autosave timer. Call `flush` first to keep the last changes. */
  dispose(): void
}

export type EditorStoreOptions = {
  cv: CV
  repository: Pick<CVWriter, 'save'>
  clock: Clock
  newId: IdFactory
  autosaveDelayMs?: number
  timers?: Timers
}

/** The autosave waits this long after the last change. */
export const AUTOSAVE_DELAY_MS = 800

const globalTimers: Timers = {
  setTimeout: (callback, delayMs) => globalThis.setTimeout(callback, delayMs),
  clearTimeout: (handle) => globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
}

/**
 * The editor state: the current CV and its save status. Each change goes
 * through `edit`. The store saves the CV a short time after the last change
 * (debounce), only when the CV reference changed, one save at a time.
 */
export function createEditorStore({
  cv,
  repository,
  clock,
  newId,
  autosaveDelayMs = AUTOSAVE_DELAY_MS,
  timers = globalTimers,
}: EditorStoreOptions): EditorStore {
  const store = new Store<EditorState>({ cv, saveStatus: { kind: 'saved' } })
  /** The CV (by reference) that is in the repository. */
  let storedCV = cv
  let timer: unknown = null
  let running: Promise<void> | null = null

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

  async function saveCurrent(): Promise<void> {
    const current = store.state.cv
    if (current === storedCV) return
    setStatus({ kind: 'saving' })
    try {
      await repository.save(touchCV(current, clock.now()))
      storedCV = current
      if (store.state.cv === current) setStatus({ kind: 'saved' })
    } catch (error) {
      // A change during the save keeps 'pending': its own save tries again.
      if (store.state.cv === current) setStatus({ kind: 'failed', error })
    }
  }

  async function flush(): Promise<void> {
    cancelTimer()
    while (running) await running
    if (store.state.cv === storedCV) return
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
    store.setState(() => ({ cv: next, saveStatus: next === storedCV ? { kind: 'saved' } : { kind: 'pending' } }))
    schedule()
    return { changed: true, createdIds }
  }

  return {
    state: store,
    edit,
    flush,
    dispose: cancelTimer,
  }
}
