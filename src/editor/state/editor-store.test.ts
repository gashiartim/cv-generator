import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  addEntry,
  createCV,
  setSummaryText,
  richTextFromPlain,
  updateContactDetails,
  type CV,
} from '~/cv'
import { sectionOfType, sequentialIds } from '~/cv/testing/test-helpers'
import { createEditorStore, type Clock, type EditorRepository } from '~/editor/state/editor-store'
import { createLocalChangeFeed } from '~/session-ports'
import { InMemoryCVRepository } from '~/storage'
import { testTimers } from '~/app/testing/test-services'

const CREATED = '2026-01-01T00:00:00.000Z'
const SAVED = '2026-05-05T12:00:00.000Z'
const DELAY = 800

const clock: Clock = { now: () => SAVED }

type SaveFn = (cv: CV) => Promise<void>

function setup({ save }: { save?: SaveFn } = {}) {
  const ids = sequentialIds('cv')
  const cv = createCV({ now: CREATED, locale: 'en-GB', newId: ids })
  const repository = new InMemoryCVRepository({ context: { now: () => SAVED, newId: ids, locale: 'en-GB' } })
  void repository.save(cv)
  const saveSpy = vi.fn(async (value: CV, expected: string) => {
    if (save) {
      await save(value)
      return 'saved' as const
    }
    return repository.saveIfUnchanged(value, expected)
  })
  const editorRepository: EditorRepository = {
    get: (id) => repository.get(id),
    create: (value) => repository.create(value),
    recordIds: () => repository.recordIds(),
    saveIfUnchanged: saveSpy,
  }
  const store = createEditorStore({
    cv,
    repository: editorRepository,
    clock,
    newId: sequentialIds('new'),
    changes: createLocalChangeFeed(),
    timers: testTimers,
    autosaveDelayMs: DELAY,
  })
  return { cv, repository, store, saveSpy }
}

const rename = (name: string) => (cv: CV) => updateContactDetails(cv, { name })

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('editor store', () => {
  it('starts with the loaded CV and the saved status', () => {
    const { cv, store } = setup()
    expect(store.state.get()).toEqual({ cv, saveStatus: { kind: 'saved' } })
  })

  it('applies a change at once and marks it as pending', () => {
    const { store } = setup()
    const result = store.edit(rename('Jane Doe'))
    expect(result.changed).toBe(true)
    expect(store.state.get().cv.contactDetails.name).toBe('Jane Doe')
    expect(store.state.get().saveStatus).toEqual({ kind: 'pending' })
  })

  it('saves once, after the delay since the last change (debounce), with updatedAt from the clock', async () => {
    const { store, saveSpy, repository, cv } = setup()
    store.edit(rename('J'))
    await vi.advanceTimersByTimeAsync(DELAY - 100)
    store.edit(rename('Ja'))
    await vi.advanceTimersByTimeAsync(DELAY - 100)
    expect(saveSpy).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(100)
    expect(saveSpy).toHaveBeenCalledTimes(1)
    const stored = await repository.get(cv.id)
    expect(stored?.contactDetails.name).toBe('Ja')
    expect(stored?.updatedAt).toBe(SAVED)
    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
  })

  it('does not save when a change gives the same CV', async () => {
    const { store, saveSpy } = setup()
    const result = store.edit((cv) => updateContactDetails(cv, { name: '' }))
    expect(result).toEqual({ changed: false, createdIds: [] })
    await vi.advanceTimersByTimeAsync(DELAY * 2)
    expect(saveSpy).not.toHaveBeenCalled()
    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
  })

  it('does not save when the changes lead back to the stored CV', async () => {
    const { store, saveSpy, cv } = setup()
    store.edit(rename('Jane'))
    store.edit(() => cv)
    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
    await vi.advanceTimersByTimeAsync(DELAY)
    expect(saveSpy).not.toHaveBeenCalled()
  })

  it('binds the id factory and returns the ids that a change made', () => {
    const { store, cv } = setup()
    const experience = sectionOfType(cv, 'experience')
    const result = store.edit((current, newId) => addEntry(current, newId, experience.id))
    expect(result.createdIds).toEqual(['new-1'])
    const section = sectionOfType(store.state.get().cv, 'experience')
    expect(section.content).toEqual({ entries: [expect.objectContaining({ id: 'new-1' })] })
  })

  it('flush saves at once and cancels the timer', async () => {
    const { store, saveSpy } = setup()
    store.edit(rename('Jane'))
    await store.flush()
    expect(saveSpy).toHaveBeenCalledTimes(1)
    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
    await vi.advanceTimersByTimeAsync(DELAY * 2)
    expect(saveSpy).toHaveBeenCalledTimes(1)
  })

  it('flush does nothing when there are no changes', async () => {
    const { store, saveSpy } = setup()
    await store.flush()
    expect(saveSpy).not.toHaveBeenCalled()
  })

  it('shows a failed save, keeps the change, and tries again on flush', async () => {
    let fail = true
    const saved: CV[] = []
    const { store } = setup({
      save: async (cv) => {
        if (fail) throw new Error('quota exceeded')
        saved.push(cv)
      },
    })
    store.edit(rename('Jane'))
    await vi.advanceTimersByTimeAsync(DELAY)
    const status = store.state.get().saveStatus
    expect(status.kind).toBe('failed')
    expect(status.kind === 'failed' && (status.error as Error).message).toBe('quota exceeded')
    expect(store.state.get().cv.contactDetails.name).toBe('Jane')

    fail = false
    await store.flush()
    expect(saved.map((cv) => cv.contactDetails.name)).toEqual(['Jane'])
    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
  })

  it('tries again after a failed save when the user makes the next change', async () => {
    let fail = true
    const saved: CV[] = []
    const { store } = setup({
      save: async (cv) => {
        if (fail) throw new Error('blocked')
        saved.push(cv)
      },
    })
    store.edit(rename('Jane'))
    await vi.advanceTimersByTimeAsync(DELAY)
    expect(store.state.get().saveStatus.kind).toBe('failed')

    fail = false
    store.edit(rename('Jane Doe'))
    expect(store.state.get().saveStatus).toEqual({ kind: 'pending' })
    await vi.advanceTimersByTimeAsync(DELAY)
    expect(saved.map((cv) => cv.contactDetails.name)).toEqual(['Jane Doe'])
  })

  it('runs one save at a time and saves a change made during a save after it', async () => {
    const pending: Array<() => void> = []
    const saved: string[] = []
    const { store } = setup({
      save: (cv) =>
        new Promise<void>((resolve) => {
          pending.push(() => {
            saved.push(cv.contactDetails.name)
            resolve()
          })
        }),
    })
    store.edit(rename('A'))
    await vi.advanceTimersByTimeAsync(DELAY)
    expect(store.state.get().saveStatus).toEqual({ kind: 'saving' })

    store.edit(rename('B'))
    const flushed = store.flush()
    await vi.advanceTimersByTimeAsync(0)
    expect(pending).toHaveLength(1)

    pending[0]!()
    await vi.advanceTimersByTimeAsync(0)
    expect(store.state.get().saveStatus).toEqual({ kind: 'saving' })
    pending[1]!()
    await flushed
    expect(saved).toEqual(['A', 'B'])
    expect(store.state.get().saveStatus).toEqual({ kind: 'saved' })
  })

  it('dispose stops a scheduled save', async () => {
    const { store, saveSpy } = setup()
    store.edit((cv) => setSummaryText(cv, sectionOfType(cv, 'summary').id, richTextFromPlain('Hello')))
    store.dispose()
    await vi.advanceTimersByTimeAsync(DELAY * 2)
    expect(saveSpy).not.toHaveBeenCalled()
  })

  it('notifies subscribers of each change', () => {
    const { store } = setup()
    const names: string[] = []
    const subscription = store.state.subscribe((state) => names.push(state.cv.contactDetails.name))
    store.edit(rename('A'))
    store.edit(rename('B'))
    subscription.unsubscribe()
    expect(names).toEqual(['A', 'B'])
  })
})
