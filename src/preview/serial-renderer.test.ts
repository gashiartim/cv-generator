import { describe, expect, it } from 'vitest'
import { createCV, createId } from '~/cv'
import { createSerialRenderer } from '~/preview/serial-renderer'
import type { CVRenderer } from '~/render'

const cv = createCV({ now: '2026-01-15T10:00:00.000Z', newId: createId })

describe('createSerialRenderer', () => {
  it('runs one render at a time, in call order, and goes on after a failure', async () => {
    const events: string[] = []
    let running = 0
    let call = 0
    const inner: CVRenderer = {
      async render() {
        const number = ++call
        running++
        expect(running).toBe(1)
        events.push(`start ${number}`)
        await new Promise((resolve) => setTimeout(resolve, 5))
        events.push(`end ${number}`)
        running--
        if (number === 2) throw new Error('failed')
        return new Uint8Array([number])
      },
    }
    const serial = createSerialRenderer(inner)
    const results = await Promise.allSettled([serial.render(cv), serial.render(cv), serial.render(cv)])
    expect(events).toEqual(['start 1', 'end 1', 'start 2', 'end 2', 'start 3', 'end 3'])
    expect(results.map((result) => result.status)).toEqual(['fulfilled', 'rejected', 'fulfilled'])
  })
})
