// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { addSection, createCV, type CV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { EditorServicesProvider, type EditorServices } from '~/editor/services/editor-services'
import { EditorSession } from '~/editor/session/EditorSession'
import { findSectionEditor } from '~/editor/sections/registry'
import type { PdfReader } from '~/preview/pdf-pages'
import type { CVRenderer } from '~/render'
import { InMemoryCVRepository } from '~/storage'

const NOW = '2026-04-01T08:00:00.000Z'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function setup(change: (cv: CV) => CV = (cv) => cv) {
  const newId = sequentialIds('id')
  const repository = new InMemoryCVRepository({ context: { now: () => NOW, newId, locale: 'en-GB' } })
  const cv = change(createCV({ now: NOW, locale: 'en-GB', newId }))
  const renderer: CVRenderer = { render: vi.fn(async () => new Uint8Array([1])) }
  const reader: PdfReader = {
    open: async () => ({
      pageCount: 1,
      rasterizePage: async () => document.createElement('canvas'),
      destroy: () => undefined,
    }),
  }
  const savePdf = vi.fn()
  const services: EditorServices = {
    repository,
    legacyMove: { status: 'no-legacy-data' },
    renderer,
    reader,
    savePdf,
    clock: { now: () => NOW },
    newId,
    locale: 'en-GB',
  }
  render(
    <EditorServicesProvider services={services}>
      <EditorSession cv={cv} />
    </EditorServicesProvider>,
  )
  return { cv, repository, savePdf, renderer }
}

describe('the editor', () => {
  it('saves a change to the contact details automatically, with no save button', async () => {
    vi.useFakeTimers()
    const { cv, repository } = setup()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane Doe' } })
    expect(screen.getByText('Saving…')).toBeTruthy()
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)))
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Jane Doe')
    expect(screen.getByText('Saved in this browser')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^save$/i })).toBeNull()
  })

  it('lists each section; a section type with no editor yet shows a message and keeps its content', async () => {
    const { cv, repository } = setup((current) => addSection(current, sequentialIds('extra'), 'languages'))
    expect(findSectionEditor('languages')).toBeUndefined()
    expect(screen.getByRole('heading', { name: 'Languages' })).toBeTruthy()
    expect(screen.getByText(/cannot edit the Languages section here yet/)).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane' } })
    cleanup()
    await act(async () => undefined)
    const stored = await repository.get(cv.id)
    expect(stored?.sections.map((section) => section.type)).toEqual(cv.sections.map((section) => section.type))
  })

  it('adds an Experience entry, opens it and moves the focus to its first field', async () => {
    setup()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add entry' })))
    expect(document.activeElement).toBe(screen.getByLabelText('Role'))
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'Engineer' } })
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: 'Acme' } })
    expect(screen.getByRole('heading', { name: /Engineer, Acme/ })).toBeTruthy()
  })

  it('downloads the PDF of an empty CV: nothing is required', async () => {
    const { savePdf } = setup()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Download PDF' })))
    expect(savePdf).toHaveBeenCalledWith(new Uint8Array([1]), 'CV.pdf')
  })

  it('collapses and opens a section form', () => {
    setup()
    const toggle = screen.getByRole('button', { name: 'Summary' })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(document.getElementById(toggle.getAttribute('aria-controls')!)?.hidden).toBe(true)
  })
})
