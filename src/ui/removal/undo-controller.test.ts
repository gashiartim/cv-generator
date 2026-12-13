import { describe, expect, it, vi } from 'vitest'
import type { Timers } from '~/session-ports'
import type { Removal } from '~/ui/removal/removal'
import { createUndoController } from '~/ui/removal/undo-controller'

/** A time limit for the tests of the timed mode. */
const UNDO_MESSAGE_MS = 10_000

/** Timers that run only when the test moves the time. */
function manualTimers() {
  let now = 0
  let nextHandle = 0
  const pending = new Map<number, { at: number; callback: () => void }>()
  const timers: Timers = {
    setTimeout(callback, delayMs) {
      pending.set(++nextHandle, { at: now + delayMs, callback })
      return nextHandle
    },
    clearTimeout(handle) {
      pending.delete(handle as number)
    },
  }
  function advance(ms: number) {
    now += ms
    for (const [handle, timer] of [...pending]) {
      if (timer.at <= now) {
        pending.delete(handle)
        timer.callback()
      }
    }
  }
  return { timers, advance, pendingCount: () => pending.size }
}

function removal(noun = 'Entry', restore: Removal['restore'] = () => true): Removal {
  return { noun, index: 0, restore: vi.fn(restore) }
}

function setup() {
  const clock = manualTimers()
  const controller = createUndoController({ durationMs: UNDO_MESSAGE_MS, timers: clock.timers })
  return { ...clock, controller }
}

describe('createUndoController with no time limit (durationMs: null)', () => {
  it('keeps the message and the undo until the user dismisses it or a new delete replaces it', async () => {
    const controller = createUndoController({ durationMs: null })
    const first = removal('Entry')
    controller.show(first)
    controller.hold('focus')
    controller.release('focus')
    controller.stop()
    expect(controller.notice()).toMatchObject({ kind: 'deleted', noun: 'Entry' })
    expect(controller.canUndo()).toBe(true)
    const second = removal('Bullet')
    controller.show(second)
    await expect(controller.undo()).resolves.toBe('restored')
    expect(first.restore).not.toHaveBeenCalled()
    expect(controller.notice()).toBeNull()
  })

  it('keeps "could not be restored" until dismissed', async () => {
    const controller = createUndoController({ durationMs: null })
    controller.show(removal('CV', () => false))
    await controller.undo()
    expect(controller.notice()).toMatchObject({ kind: 'not-restored' })
    controller.dismiss()
    expect(controller.notice()).toBeNull()
  })
})

describe('createUndoController with a time limit', () => {
  it('shows "deleted" with undo, and closes after the time', () => {
    const { controller, advance } = setup()
    controller.show(removal())
    expect(controller.notice()).toMatchObject({ kind: 'deleted', noun: 'Entry', restoring: false })
    expect(controller.canUndo()).toBe(true)
    advance(UNDO_MESSAGE_MS - 1)
    expect(controller.notice()).not.toBeNull()
    advance(1)
    expect(controller.notice()).toBeNull()
    expect(controller.canUndo()).toBe(false)
  })

  it('tells the subscribers of each change, and gives the same notice object until it changes', () => {
    const { controller } = setup()
    const listener = vi.fn()
    const stop = controller.subscribe(listener)
    controller.show(removal())
    expect(controller.notice()).toBe(controller.notice())
    expect(listener).toHaveBeenCalledTimes(1)
    stop()
    controller.dismiss()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('stops the time while held (pointer or focus) and starts the full time again after the last hold', () => {
    const { controller, advance } = setup()
    controller.show(removal())
    advance(9_000)
    controller.hold('pointer')
    controller.hold('focus')
    advance(60_000)
    expect(controller.notice()).not.toBeNull()
    controller.release('pointer')
    advance(60_000)
    expect(controller.notice()).not.toBeNull()
    controller.release('focus')
    advance(UNDO_MESSAGE_MS - 1)
    expect(controller.notice()).not.toBeNull()
    advance(1)
    expect(controller.notice()).toBeNull()
  })

  it('a release with no hold does not restart the time', () => {
    const { controller, advance } = setup()
    controller.show(removal())
    advance(9_000)
    controller.release('focus')
    advance(1_000)
    expect(controller.notice()).toBeNull()
  })

  it('undo restores one time and closes the message', async () => {
    const { controller, pendingCount } = setup()
    const deleted = removal()
    controller.show(deleted)
    await expect(controller.undo()).resolves.toBe('restored')
    expect(controller.notice()).toBeNull()
    expect(pendingCount()).toBe(0)
    await expect(controller.undo()).resolves.toBe('none')
    expect(deleted.restore).toHaveBeenCalledTimes(1)
  })

  it('latest only: a new delete replaces the message, and the older removal is not restored', async () => {
    const { controller } = setup()
    const first = removal('Entry')
    const second = removal('Bullet')
    controller.show(first)
    controller.show(second)
    expect(controller.notice()).toMatchObject({ kind: 'deleted', noun: 'Bullet' })
    await controller.undo()
    expect(first.restore).not.toHaveBeenCalled()
    expect(second.restore).toHaveBeenCalledTimes(1)
  })

  it('a new delete starts the full time again', () => {
    const { controller, advance } = setup()
    controller.show(removal())
    advance(9_000)
    controller.show(removal())
    advance(9_000)
    expect(controller.notice()).not.toBeNull()
  })

  it.each([
    ['returns false', () => false],
    ['rejects', () => Promise.reject(new Error('storage'))],
    ['resolves false', () => Promise.resolve(false)],
  ])('says "not restored" when the restore %s, and closes it after the time', async (_name, restore) => {
    const { controller, advance } = setup()
    controller.show(removal('CV', restore as Removal['restore']))
    await expect(controller.undo()).resolves.toBe('not-restored')
    expect(controller.notice()).toMatchObject({ kind: 'not-restored', noun: 'CV' })
    expect(controller.canUndo()).toBe(false)
    advance(UNDO_MESSAGE_MS)
    expect(controller.notice()).toBeNull()
  })

  it('while an async restore runs: no second undo, no timeout; a newer delete keeps its message', async () => {
    const { controller, advance } = setup()
    let finish: (restored: boolean) => void = () => undefined
    const slow = removal('CV', () => new Promise<boolean>((resolve) => (finish = resolve)))
    controller.show(slow)
    const running = controller.undo()
    expect(controller.notice()).toMatchObject({ kind: 'deleted', restoring: true })
    expect(controller.canUndo()).toBe(false)
    await expect(controller.undo()).resolves.toBe('none')
    advance(60_000)
    expect(controller.notice()).toMatchObject({ restoring: true })
    controller.show(removal('Entry'))
    finish(true)
    await expect(running).resolves.toBe('restored')
    expect(controller.notice()).toMatchObject({ kind: 'deleted', noun: 'Entry', restoring: false })
  })

  it('dismiss closes the message and drops the removal', async () => {
    const { controller, pendingCount } = setup()
    const deleted = removal()
    controller.show(deleted)
    controller.dismiss()
    expect(controller.notice()).toBeNull()
    expect(pendingCount()).toBe(0)
    await expect(controller.undo()).resolves.toBe('none')
    expect(deleted.restore).not.toHaveBeenCalled()
  })

  it('stop clears the timer; a later delete starts it again', () => {
    const { controller, advance, pendingCount } = setup()
    controller.show(removal())
    controller.stop()
    expect(pendingCount()).toBe(0)
    controller.show(removal())
    advance(UNDO_MESSAGE_MS)
    expect(controller.notice()).toBeNull()
  })
})
