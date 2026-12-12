// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW, TEST_TEMPLATES, testServices } from '~/app/testing/test-services'
import { createCV, setPhoto, setTemplate, type CV } from '~/cv'
import { PhotoField } from '~/editor/contact/PhotoField'
import { FAKE_JPEG_DATA_URL, fakePhotoCodec } from '~/photo-port/testing/fake-photo-codec'
import type { TemplateSummary } from '~/render'
import { createEditorStore, type EditorStore } from '~/editor/state/editor-store'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'
import type { Removal } from '~/ui/removal/removal'
import { RemovalReporterProvider } from '~/ui/removal/removal-reporter'

afterEach(() => {
  cleanup()
})

/** The fake catalog and one template with a photo position. */
const TEMPLATES_WITH_PHOTO: readonly TemplateSummary[] = [
  ...TEST_TEMPLATES,
  { id: 'sidebar', name: 'Sidebar', defaultFontPairId: 'inter', showsPhoto: true },
]

function setup({ cv: change = (cv: CV) => cv, codec = fakePhotoCodec(), templates = TEST_TEMPLATES } = {}) {
  const services = testServices({ photoCodec: codec, templates: { list: async () => templates } })
  const cv = change(createCV({ now: TEST_NOW, locale: 'en-GB', newId: services.newId }))
  const store: EditorStore = createEditorStore({
    cv,
    repository: services.repository,
    clock: services.clock,
    timers: services.timers,
    newId: services.newId,
    changes: services.changes,
  })
  const removals: Removal[] = []
  render(
    <AppServicesProvider services={services}>
      <EditorStoreProvider store={store}>
        <RemovalReporterProvider report={(removal) => removals.push(removal)}>
          <PhotoField />
        </RemovalReporterProvider>
      </EditorStoreProvider>
    </AppServicesProvider>,
  )
  const contact = () => store.state.get().cv.contactDetails
  return { contact, removals, store }
}

function chooseFile(file: File) {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')!
  Object.defineProperty(input, 'files', { value: [file], configurable: true })
  fireEvent.change(input)
}

const image = () => new File(['x'], 'me.jpg', { type: 'image/jpeg' })

describe('PhotoField', () => {
  it('has no photo and no switch by default', () => {
    setup()
    expect(screen.getByRole('button', { name: 'Add photo' })).toBeTruthy()
    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.getByRole('group', { name: 'Photo (optional)' })).toBeTruthy()
  })

  it('opens the file picker from the button', () => {
    setup()
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!
    const click = vi.spyOn(input, 'click').mockImplementation(() => undefined)
    fireEvent.click(screen.getByRole('button', { name: 'Add photo' }))
    expect(click).toHaveBeenCalled()
    expect(input.accept).toBe('image/jpeg,image/png,image/webp')
  })

  it('adds a chosen photo, shows it, and keeps it hidden on the CV until the user turns it on', async () => {
    const { contact } = setup()
    await act(async () => chooseFile(image()))
    expect(contact().photo).toEqual({ dataUrl: FAKE_JPEG_DATA_URL })
    expect(contact().showPhoto).toBe(false)
    expect(screen.getByRole<HTMLImageElement>('img', { name: 'Your photo' }).src).toBe(FAKE_JPEG_DATA_URL)
    expect(screen.getByRole('button', { name: 'Replace photo' })).toBeTruthy()

    const toggle = screen.getByRole<HTMLInputElement>('switch', { name: 'Show photo on the CV' })
    expect(toggle.checked).toBe(false)
    fireEvent.click(toggle)
    expect(contact().showPhoto).toBe(true)
  })

  it('shows a clear message for a file that is not an image, and keeps the photo', async () => {
    const { contact } = setup({ cv: (cv) => setPhoto(cv, { dataUrl: 'data:image/png;base64,AAAA' }) })
    await act(async () => chooseFile(new File(['x'], 'cv.pdf', { type: 'application/pdf' })))
    expect(screen.getByRole('alert').textContent).toMatch(/not an image/)
    expect(contact().photo).toEqual({ dataUrl: 'data:image/png;base64,AAAA' })
  })

  it('shows a clear message for an image that cannot be read', async () => {
    setup({ codec: fakePhotoCodec(null) })
    await act(async () => chooseFile(image()))
    expect(screen.getByRole('alert').textContent).toMatch(/cannot be read/)
  })

  it('removes the photo, reports the removal for undo, and moves the focus to the add button', async () => {
    const { contact, removals } = setup({ cv: (cv) => setPhoto(cv, { dataUrl: 'data:image/png;base64,AAAA' }) })
    fireEvent.click(screen.getByRole('button', { name: 'Remove photo' }))
    expect(contact().photo).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Add photo' }))
    expect(removals).toHaveLength(1)
    expect(removals[0]?.noun).toBe('Photo')

    await act(async () => removals[0]!.restore())
    expect(contact().photo).toEqual({ dataUrl: 'data:image/png;base64,AAAA' })
  })

  it('says so when the selected template does not show a photo, and names the templates that do', async () => {
    setup({ cv: (cv) => setTemplate(cv, 'modern'), templates: TEMPLATES_WITH_PHOTO })
    const note = await screen.findByText(/does not show a photo/)
    expect(note.textContent).toBe(
      'The selected template, Modern, does not show a photo. To show your photo, select Sidebar under Template and style.',
    )
    const describedBy = screen.getByRole('group', { name: 'Photo (optional)' }).getAttribute('aria-describedby')
    expect(describedBy?.split(' ')).toContain(note.id)
  })

  it('says nothing about the template when the selected template shows the photo', async () => {
    setup({ cv: (cv) => setTemplate(cv, 'sidebar'), templates: TEMPLATES_WITH_PHOTO })
    await act(async () => undefined)
    expect(screen.queryByText(/does not show a photo/)).toBeNull()
    expect(screen.getByText(/stays in this browser/)).toBeTruthy()
  })
})
