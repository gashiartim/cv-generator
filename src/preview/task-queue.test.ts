import { describe, expect, it } from 'vitest'
import { createTaskQueue } from '~/preview/task-queue'

function deferred() {
  let resolve!: () => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('createTaskQueue', () => {
  it('runs one task at a time, in order, also after a task fails', async () => {
    const queue = createTaskQueue()
    const started: string[] = []
    const first = deferred()
    const second = deferred()
    const signal = new AbortController().signal

    const a = queue.run(async () => {
      started.push('a')
      await first.promise
    }, signal)
    const b = queue.run(async () => {
      started.push('b')
      await second.promise
    }, signal)
    const c = queue.run(async () => void started.push('c'), signal)

    await flush()
    expect(started).toEqual(['a'])
    first.reject(new Error('render failed'))
    await expect(a).rejects.toThrow('render failed')
    await flush()
    expect(started).toEqual(['a', 'b'])
    second.resolve()
    await b
    await c
    expect(started).toEqual(['a', 'b', 'c'])
  })

  it('does not start a task that was cancelled before its turn', async () => {
    const queue = createTaskQueue()
    const started: string[] = []
    const first = deferred()
    const controller = new AbortController()

    const a = queue.run(async () => {
      started.push('a')
      await first.promise
    }, new AbortController().signal)
    const b = queue.run(async () => void started.push('b'), controller.signal)
    controller.abort()
    first.resolve()
    await a
    await expect(b).rejects.toBeDefined()
    expect(started).toEqual(['a'])
  })
})
