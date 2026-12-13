// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createCV, createId } from '~/cv'
import type { PdfReader } from '~/preview/pdf-pages'
import { createTaskQueue } from '~/preview/task-queue'
import { useFirstPagePicture } from '~/preview/use-first-page-picture'
import type { CVRenderer } from '~/render'

const cv = createCV({ now: '2026-01-15T10:00:00.000Z', newId: createId })

function setup() {
  const renderer: CVRenderer = { render: vi.fn(async () => new Uint8Array([1])) }
  const reader: PdfReader = {
    open: async () => ({ pageCount: 1, rasterizePage: async () => document.createElement('canvas'), destroy: () => undefined }),
  }
  const queue = createTaskQueue()
  const hook = renderHook(
    ({ version, visible }: { version: unknown; visible: boolean }) =>
      useFirstPagePicture(cv, { version, renderer, reader, queue, pixelWidth: 100, visible }),
    { initialProps: { version: 'v1', visible: false } },
  )
  const settle = () => act(async () => undefined)
  return { renderer, hook, settle }
}

describe('useFirstPagePicture', () => {
  it('renders only while visible, and again only when the version changes', async () => {
    const { renderer, hook, settle } = setup()
    await settle()
    expect(renderer.render).not.toHaveBeenCalled()

    hook.rerender({ version: 'v1', visible: true })
    await settle()
    expect(renderer.render).toHaveBeenCalledTimes(1)
    expect(hook.result.current.picture).not.toBeNull()

    // Out of view and back: the same version is not rendered again.
    hook.rerender({ version: 'v1', visible: false })
    hook.rerender({ version: 'v1', visible: true })
    await settle()
    expect(renderer.render).toHaveBeenCalledTimes(1)

    // A new version while hidden waits until the picture is visible again.
    hook.rerender({ version: 'v2', visible: false })
    await settle()
    expect(renderer.render).toHaveBeenCalledTimes(1)
    hook.rerender({ version: 'v2', visible: true })
    await settle()
    expect(renderer.render).toHaveBeenCalledTimes(2)
  })
})
