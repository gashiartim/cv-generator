// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW as NOW, testServices } from '~/app/testing/test-services'
import { createCV, updateContactDetails, type CV } from '~/cv'
import { DesignPanel } from '~/editor/design/DesignPanel'
import { createEditorStore } from '~/editor/state/editor-store'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'
import { AnnouncerProvider } from '~/ui/announcer'

/** Observers that report at once: the element is visible and 200 px wide. */
function stubObservers() {
  class Visible {
    constructor(private readonly callback: (entries: unknown[]) => void) {}
    observe() {
      this.callback([{ isIntersecting: true, contentRect: { width: 200 } }])
    }
    disconnect() {}
  }
  vi.stubGlobal('IntersectionObserver', Visible)
  vi.stubGlobal('ResizeObserver', Visible)
}

beforeEach(stubObservers)

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

async function setup(change: (cv: CV) => CV = (cv) => cv) {
  const services = testServices()
  const cv = change(createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
  await services.repository.save(cv)
  const store = createEditorStore({ cv, ...services })
  render(
    <AppServicesProvider services={services}>
      <AnnouncerProvider>
        <EditorStoreProvider store={store}>
          <DesignPanel />
        </EditorStoreProvider>
      </AnnouncerProvider>
    </AppServicesProvider>,
  )
  await act(async () => undefined)
  return { store, renderer: services.renderer, current: () => store.state.get().cv }
}

const group = (name: string) => screen.getByRole('group', { name })

describe('the template gallery', () => {
  it('lists each template of the catalog as a radio option with its name; the current one is selected', async () => {
    await setup()
    const radios = within(group('Template')).getAllByRole('radio')
    expect(radios.map((radio) => radio.getAttribute('value'))).toEqual(['modern', 'classic'])
    expect(screen.getByRole('radio', { name: /Modern/ })).toHaveProperty('checked', true)
    expect(screen.getByText('Selected')).toBeTruthy()
    // One group: the arrow keys move between the options.
    expect(new Set(radios.map((radio) => radio.getAttribute('name'))).size).toBe(1)
  })

  it('changes the template and nothing else', async () => {
    const { current } = await setup((cv) => updateContactDetails(cv, { name: 'Ana' }))
    const before = current()
    fireEvent.click(screen.getByRole('radio', { name: /Classic/ }))
    expect(current().templateId).toBe('classic')
    expect(current().contactDetails).toBe(before.contactDetails)
    expect(current().sections).toBe(before.sections)
    expect(current().styleOptions).toBe(before.styleOptions)
  })

  it('renders a thumbnail of the own CV in each template', async () => {
    const { renderer } = await setup((cv) => updateContactDetails(cv, { name: 'Ana' }))
    await act(async () => undefined)
    const rendered = vi.mocked(renderer.render).mock.calls.map(([cv]) => [cv.templateId, cv.contactDetails.name])
    expect(rendered).toEqual([
      ['modern', 'Ana'],
      ['classic', 'Ana'],
    ])
    expect(screen.getByText(/first page of your CV/)).toBeTruthy()
  })

  it('shows the example CV when the CV is empty', async () => {
    const { renderer } = await setup()
    await act(async () => undefined)
    const names = vi.mocked(renderer.render).mock.calls.map(([cv]) => cv.contactDetails.name)
    expect(names).toEqual(['Jane Doe', 'Jane Doe'])
    expect(screen.getByText(/example CV until you add your own content/)).toBeTruthy()
  })

  it('does not render the thumbnails again when only the template changes', async () => {
    const { renderer } = await setup((cv) => updateContactDetails(cv, { name: 'Ana' }))
    await act(async () => undefined)
    vi.mocked(renderer.render).mockClear()
    fireEvent.click(screen.getByRole('radio', { name: /Classic/ }))
    await act(async () => undefined)
    expect(renderer.render).not.toHaveBeenCalled()
  })
})

describe('the style options', () => {
  it('sets a preset accent colour', async () => {
    const { current } = await setup()
    fireEvent.click(within(group('Accent colour')).getByRole('radio', { name: 'Teal' }))
    expect(current().styleOptions.accentColor).toBe('#0f766e')
  })

  it('warns about a custom colour with low contrast and offers a darker shade', async () => {
    const { current } = await setup()
    expect(screen.queryByText(/hard to read/)).toBeNull()
    fireEvent.input(screen.getByLabelText(/Custom colour/), { target: { value: '#ffcc00' } })
    expect(current().styleOptions.accentColor).toBe('#ffcc00')
    const warning = screen.getByText(/hard to read on the white page: the contrast is 1\.\d:1/)
    // Announced one time, not a live region that speaks on each colour change.
    expect(warning.closest('[aria-live]')).toBeNull()
    expect(screen.getByText(/A darker shade is available/)).toBeTruthy()
    const fix = screen.getByRole('button', { name: /Use a darker shade/ })
    fix.focus()
    fireEvent.click(fix)
    expect(current().styleOptions.accentColor).not.toBe('#ffcc00')
    expect(screen.queryByText(/hard to read/)).toBeNull()
    expect(screen.getByText(`Accent colour changed to ${current().styleOptions.accentColor}`)).toBeTruthy()
    // The button went away: the focus is on the custom colour, not lost.
    expect(document.activeElement).toBe(screen.getByLabelText(/Custom colour/))
  })

  it('sets the font pair; the template default names the pair of the template', async () => {
    const { current } = await setup()
    const fonts = group('Font pair')
    expect(within(fonts).getByRole('radio', { name: 'Template default (Inter)' })).toHaveProperty('checked', true)
    fireEvent.click(within(fonts).getByRole('radio', { name: 'Source Serif' }))
    expect(current().styleOptions.fontPairId).toBe('source-serif')
  })

  it('sets the density', async () => {
    const { current } = await setup()
    expect(within(group('Density')).getByRole('radio', { name: /Normal/ })).toHaveProperty('checked', true)
    fireEvent.click(within(group('Density')).getByRole('radio', { name: /Compact/ }))
    expect(current().styleOptions.density).toBe('compact')
  })
})

describe('the paper size', () => {
  it('shows the paper size of the CV and changes it', async () => {
    const { current } = await setup()
    expect(within(group('Paper size')).getByRole('radio', { name: /A4/ })).toHaveProperty('checked', true)
    fireEvent.click(within(group('Paper size')).getByRole('radio', { name: /US Letter/ }))
    expect(current().paperSize).toBe('letter')
  })

  it('autosaves a change with the CV', async () => {
    vi.useFakeTimers()
    const services = testServices()
    const cv = createCV({ now: NOW, locale: 'en-US', newId: services.newId })
    expect(cv.paperSize).toBe('letter')
    await services.repository.save(cv)
    const store = createEditorStore({ cv, ...services })
    render(
      <AppServicesProvider services={services}>
        <EditorStoreProvider store={store}>
          <DesignPanel />
        </EditorStoreProvider>
      </AppServicesProvider>,
    )
    await act(async () => undefined)
    fireEvent.click(screen.getByRole('radio', { name: /A4/ }))
    fireEvent.click(screen.getByRole('radio', { name: /Relaxed/ }))
    await act(async () => void (await vi.advanceTimersByTimeAsync(2000)))
    const stored = await services.repository.get(cv.id)
    expect(stored?.paperSize).toBe('a4')
    expect(stored?.styleOptions.density).toBe('relaxed')
  })
})
