// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW as NOW, testServices } from '~/app/testing/test-services'
import { addSection, createCV, SECTION_TYPES, type CV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { usePageCount, RenderedDocumentProvider } from '~/editor/document/rendered-document'
import { EditorSession } from '~/editor/session/EditorSession'
import type { StartChoice } from '~/editor/session/start-cv'
import { StartCV } from '~/editor/session/StartCV'
import { BackLinkProvider } from '~/editor/shell/back-link'
import { findSectionEditor } from '~/editor/sections/registry'
import { SectionWithoutEditor } from '~/editor/sections/SectionWithoutEditor'
import { createEditorStore } from '~/editor/state/editor-store'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

async function setup(change: (cv: CV) => CV = (cv) => cv) {
  const services = testServices()
  const cv = change(createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
  // The editor opens only stored CVs (StartCV and OpenCV load them).
  await services.repository.save(cv)
  render(
    <AppServicesProvider services={services}>
      <AppFeedback>
        <EditorSession cv={cv} />
      </AppFeedback>
    </AppServicesProvider>,
  )
  return { cv, repository: services.repository, savePdf: services.savePdf, renderer: services.renderer }
}

describe('the editor', () => {
  it('saves a change to the contact details automatically, with no save button', async () => {
    vi.useFakeTimers()
    const { cv, repository } = await setup()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane Doe' } })
    expect(screen.getByText('Saving…')).toBeTruthy()
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)))
    expect((await repository.get(cv.id))?.contactDetails.name).toBe('Jane Doe')
    expect(screen.getByText('Saved in this browser')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^save$/i })).toBeNull()
  })

  it('has an editor for each section type of the model', () => {
    expect(SECTION_TYPES.filter((type) => !findSectionEditor(type))).toEqual([])
  })

  it('shows the fallback message for a section with no editor', () => {
    const section = createCV({ now: NOW, newId: sequentialIds('fallback') }).sections[0]!
    render(<SectionWithoutEditor section={section} />)
    expect(screen.getByText(new RegExp(`cannot edit the ${section.title} section here yet`))).toBeTruthy()
  })

  it('keeps every section on save when a different field changes', async () => {
    const { cv, repository } = await setup((current) => addSection(current, sequentialIds('extra'), 'publications'))
    expect(screen.getByRole('heading', { name: 'Publications' })).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane' } })
    cleanup()
    await act(async () => undefined)
    const stored = await repository.get(cv.id)
    expect(stored?.sections.map((section) => section.type)).toEqual(cv.sections.map((section) => section.type))
  })

  it('adds an Experience entry, opens it and moves the focus to its first field', async () => {
    await setup()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add entry' })))
    expect(document.activeElement).toBe(screen.getByLabelText('Role'))
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'Engineer' } })
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: 'Acme' } })
    expect(screen.getByRole('heading', { name: /Engineer, Acme/ })).toBeTruthy()
  })

  it('downloads the PDF of an empty CV: nothing is required', async () => {
    const { savePdf } = await setup()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Download PDF' })))
    expect(savePdf).toHaveBeenCalledWith(new Uint8Array([1]), 'CV.pdf')
  })

  it('collapses and opens a section form', async () => {
    await setup()
    const toggle = screen.getByRole('button', { name: 'Summary' })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(document.getElementById(toggle.getAttribute('aria-controls')!)?.hidden).toBe(true)
  })

  it('does not announce the normal save status on each change', async () => {
    vi.useFakeTimers()
    await setup()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane' } })
    const status = screen.getByText('Saving…')
    expect(status.closest('[role="status"], [role="alert"], [aria-live]')).toBeNull()
  })

  it('deletes an entry: the removal is announced and the focus goes to the add button', async () => {
    await setup()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add entry' })))
    await act(async () => fireEvent.click(screen.getByRole('button', { name: /^Delete entry 1/ })))
    expect(screen.queryByLabelText('Role')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Add entry' }))
    expect(screen.getByText('Entry deleted')).toBeTruthy()
  })

  it('moves a link with the move buttons and announces the new position', async () => {
    await setup()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add link' })))
    fireEvent.change(screen.getByLabelText('Link 1 address'), { target: { value: 'a.dev' } })
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add link' })))
    fireEvent.change(screen.getByLabelText('Link 2 address'), { target: { value: 'b.dev' } })
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Move link 2 up' })))
    expect((screen.getByLabelText('Link 1 address') as HTMLInputElement).value).toBe('b.dev')
    expect(screen.getByText('Link moved to position 1 of 2')).toBeTruthy()
  })
})

describe('the page lifecycle (from the app edge)', () => {
  it('saves at once when the page is hidden, and tracks the last save when the editor closes', async () => {
    let hide: () => void = () => undefined
    const services = testServices({ pageLifecycle: { onHide: (callback) => ((hide = callback), () => undefined) } })
    const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
    await services.repository.save(cv)
    const view = render(
      <AppServicesProvider services={services}>
        <AppFeedback>
          <EditorSession cv={cv} />
        </AppFeedback>
      </AppServicesProvider>,
    )
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane' } })
    await act(async () => hide())
    expect((await services.repository.get(cv.id))?.contactDetails.name).toBe('Jane')

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane Doe' } })
    view.unmount()
    await services.saveTracker.settled(cv.id)
    expect((await services.repository.get(cv.id))?.contactDetails.name).toBe('Jane Doe')
  })
})

describe('starting the editor', () => {
  it('makes no CV when the URL names none: a user with no CV goes to the start screen (also in StrictMode)', async () => {
    const services = testServices()
    const chosen: StartChoice[] = []
    render(
      <StrictMode>
        <AppServicesProvider services={services}>
          <StartCV onChosen={(choice) => chosen.push(choice)} />
        </AppServicesProvider>
      </StrictMode>,
    )
    await act(async () => undefined)
    expect(await services.repository.list()).toHaveLength(0)
    expect(chosen.at(-1)).toEqual({ kind: 'start-screen' })
  })
})

describe('the way back to the CV list', () => {
  it('shows the back link that the route gives, next to the CV name', async () => {
    const services = testServices()
    const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId, name: 'Frontend – Acme' })
    await services.repository.save(cv)
    render(
      <AppServicesProvider services={services}>
        <AppFeedback>
          <BackLinkProvider link={<a href="/cvs">Your CVs</a>}>
            <EditorSession cv={cv} />
          </BackLinkProvider>
        </AppFeedback>
      </AppServicesProvider>,
    )
    expect(screen.getByRole('link', { name: 'Your CVs' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1, name: 'Frontend – Acme' })).toBeTruthy()
  })
})

describe('the rendered document', () => {
  it('gives the page count to any reader, with no Preview on the screen', async () => {
    const services = testServices()
    const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
    const store = createEditorStore({ cv, ...services })
    function PageCount() {
      return <p>Pages: {usePageCount() ?? 'unknown'}</p>
    }
    vi.useFakeTimers()
    render(
      <AppServicesProvider services={services}>
        <EditorStoreProvider store={store}>
          <RenderedDocumentProvider>
            <PageCount />
          </RenderedDocumentProvider>
        </EditorStoreProvider>
      </AppServicesProvider>,
    )
    expect(screen.getByText('Pages: unknown')).toBeTruthy()
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)))
    expect(screen.getByText('Pages: 1')).toBeTruthy()
    expect(services.renderer.render).toHaveBeenCalledTimes(1)
  })
})
