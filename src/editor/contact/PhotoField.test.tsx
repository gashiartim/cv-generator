// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW, testServices } from '~/app/testing/test-services'
import { createCV, setPhoto, type CV } from '~/cv'
import { PhotoField } from '~/editor/contact/PhotoField'
import { FAKE_JPEG_DATA_URL, fakePhotoCodec } from '~/editor/contact/photo/testing/fake-photo-codec'
import { createEditorStore, type EditorStore } from '~/editor/state/editor-store'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'
import type { Removal } from '~/ui/removal/removal'
import { RemovalReporterProvider } from '~/ui/removal/removal-reporter'

afterEach(() => {
  cleanup()
})

function setup({ cv: change = (cv: CV) => cv, codec = fakePhotoCodec() } = {}) {
  const services = testServices({ photoCodec: codec })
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
})
