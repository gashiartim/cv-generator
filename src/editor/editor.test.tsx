// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW as NOW, testServices } from '~/app/testing/test-services'
import { addSection, createCV, CURRENT_SCHEMA_VERSION, SECTION_TYPES, updateContactDetails, type CV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { usePageCount, RenderedDocumentProvider } from '~/editor/document/rendered-document'
import { EditorSession } from '~/editor/session/EditorSession'
import { OpenCV, SETTLE_TIMEOUT_MS } from '~/editor/session/OpenCV'
import type { StartChoice } from '~/editor/session/start-cv'
import { StartCV } from '~/editor/session/StartCV'
import { BackLinkProvider } from '~/editor/shell/back-link'
import { findSectionEditor } from '~/editor/sections/registry'
import { SectionWithoutEditor } from '~/editor/sections/SectionWithoutEditor'
import { createEditorStore, type EditorStore } from '~/editor/state/editor-store'
import { SaveStatusIndicator } from '~/editor/shell/SaveStatusIndicator'
import { AnnouncerProvider } from '~/ui/announcer'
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
    const toggle = screen.getByRole('button', { name: 'Summary', expanded: true })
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
    const services = testServices({ pageLifecycle: { onHide: (callback) => ((hide = callback), () => undefined), blockClose: () => () => undefined } })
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

describe('a CV deleted in another place while the editor is open', () => {
  it('tells the user with an alert and a link back to the CV list; the focus stays where it is', async () => {
    const services = testServices()
    const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId, name: 'Frontend' })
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
    const name = screen.getByLabelText('Name')
    name.focus()
    expect(screen.queryByRole('alert')).toBeNull()

    const removed = (await services.repository.delete(cv.id))!
    await act(async () => services.changes.publish({ cvId: cv.id, updatedAt: removed.updatedAt, deleted: true }))

    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('This CV was deleted')
    expect(within(alert).getByRole('link', { name: 'Your CVs' })).toBeTruthy()
    expect(document.activeElement).toBe(name)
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

describe('opening a CV after a save that never ends', () => {
  it('opens the editor after the deadline', async () => {
    vi.useFakeTimers()
    const services = testServices()
    const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
    await services.repository.save(cv)
    services.saveTracker.track(cv.id, new Promise(() => undefined))
    render(
      <AppServicesProvider services={services}>
        <AppFeedback>
          <OpenCV cvId={cv.id} notFound={<p>Not found</p>} />
        </AppFeedback>
      </AppServicesProvider>,
    )
    await act(async () => void (await vi.advanceTimersByTimeAsync(100)))
    expect(screen.queryByLabelText('Name')).toBeNull()
    await act(async () => void (await vi.advanceTimersByTimeAsync(SETTLE_TIMEOUT_MS)))
    expect(screen.getByLabelText('Name')).toBeTruthy()
  })
})

describe('the save status during a conflict', () => {
  async function conflict() {
    vi.useFakeTimers()
    const services = testServices()
    const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
    await services.repository.save(cv)
    const make = () => {
      const store = createEditorStore({ cv, ...services, autosaveDelayMs: 800 })
      store.connect()
      return store
    }
    const other = make()
    const mine: EditorStore = make()
    render(
      <AnnouncerProvider>
        <EditorStoreProvider store={mine}>
          <SaveStatusIndicator />
        </EditorStoreProvider>
      </AnnouncerProvider>,
    )
    await act(async () => {
      other.edit((current) => updateContactDetails(current, { name: 'Other' }))
      mine.edit((current) => updateContactDetails(current, { location: 'Mine' }))
      await vi.advanceTimersByTimeAsync(1000)
    })
    return { mine, services }
  }

  it('"Use the other version": the focus stays in the status and the discard is announced', async () => {
    const { mine } = await conflict()
    const button = screen.getByRole('button', { name: 'Use the other version' })
    button.focus()
    await act(async () => {
      fireEvent.click(button)
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(mine.state.get().cv.contactDetails.name).toBe('Other')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(document.activeElement?.textContent).toBe('Saved in this browser')
    expect(screen.getByText('The other version is open. Your changes in this tab were discarded.')).toBeTruthy()
    expect(screen.queryByText('Your changes are saved')).toBeNull()
  })

  it('"Keep my version": the focus stays in the status and the save is announced', async () => {
    const { mine, services } = await conflict()
    const button = screen.getByRole('button', { name: 'Keep my version' })
    button.focus()
    await act(async () => {
      fireEvent.click(button)
      await vi.advanceTimersByTimeAsync(0)
    })
    expect((await services.repository.get(mine.state.get().cv.id))?.contactDetails.location).toBe('Mine')
    expect(document.activeElement?.textContent).toBe('Saved in this browser')
    expect(screen.getByText('Your changes are saved')).toBeTruthy()
  })
})

describe('the close-tab warning', () => {
  it('is active only while changes cannot be saved', async () => {
    vi.useFakeTimers()
    let active: () => boolean = () => false
    const services = testServices({
      pageLifecycle: { onHide: () => () => undefined, blockClose: (check) => ((active = check), () => undefined) },
    })
    const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
    await services.repository.save(cv)
    vi.spyOn(services.repository, 'saveIfUnchanged').mockRejectedValueOnce(new Error('disk full'))
    render(
      <AppServicesProvider services={services}>
        <AppFeedback>
          <EditorSession cv={cv} />
        </AppFeedback>
      </AppServicesProvider>,
    )
    expect(active()).toBe(false)
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane' } })
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)))
    expect(screen.getByRole('alert').textContent).toMatch(/not saved/)
    expect(active()).toBe(true)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })))
    expect(active()).toBe(false)
  })
})

describe('a CV that a newer version of CraftCV saved', () => {
  it('tells the user, offers the way back and a reload, and writes nothing', async () => {
    vi.useFakeTimers()
    let active: () => boolean = () => false
    const services = testServices({
      pageLifecycle: { onHide: () => () => undefined, blockClose: (check) => ((active = check), () => undefined) },
    })
    const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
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
    const records = (services.repository as unknown as { records: Map<string, unknown> }).records
    const newer = { id: cv.id, schemaVersion: CURRENT_SCHEMA_VERSION + 1, data: 'of the newer version' }
    records.set(cv.id, newer)
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane' } })
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Use the other version' }))
      await vi.advanceTimersByTimeAsync(0)
    })

    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('A newer version of CraftCV saved this CV')
    expect(alert.textContent).toContain('Reload the page')
    expect(within(alert).getByRole('link', { name: 'Your CVs' })).toBeTruthy()
    expect(within(alert).queryByRole('button')).toBeNull()
    expect(records.get(cv.id)).toEqual(newer)
    expect(active()).toBe(true)
  })
})
