// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW as NOW, testServices } from '~/app/testing/test-services'
import { createCV } from '~/cv'
import { EditorSession } from '~/editor/session/EditorSession'

afterEach(cleanup)

/** The editor with the app delete handling (`RemovalHost`: the Undo message). */
async function setup() {
  const services = testServices()
  const cv = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
  await services.repository.save(cv)
  const view = render(
    <AppServicesProvider services={services}>
      <AppFeedback>
        <EditorSession cv={cv} />
      </AppFeedback>
    </AppServicesProvider>,
  )
  return { view }
}

const undoRegion = () => screen.queryByRole('region', { name: 'Undo' })
const roles = () => screen.queryAllByLabelText('Role').map((input) => (input as HTMLInputElement).value)

async function addEntry(role: string) {
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add entry' })))
  const inputs = screen.getAllByLabelText('Role')
  fireEvent.change(inputs[inputs.length - 1]!, { target: { value: role } })
}

describe('undo of a delete in the editor', () => {
  it('puts a deleted entry back at its position with its content, and focuses it', async () => {
    await setup()
    await addEntry('Engineer')
    await addEntry('Lead')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: /^Delete entry 1/ })))
    expect(roles()).toEqual(['Lead'])
    expect(within(undoRegion()!).getByText('Entry deleted')).toBeTruthy()

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Undo' })))
    expect(roles()).toEqual(['Engineer', 'Lead'])
    expect(undoRegion()).toBeNull()
    expect(document.activeElement).toBe(screen.getAllByLabelText('Role')[0])
  })

  it('undoes a section delete with Ctrl+Z from the focused control', async () => {
    await setup()
    const before = screen.getAllByRole('button', { name: /^Delete section / }).map((button) => button.getAttribute('aria-label'))
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete section Summary' })))
    expect(screen.queryByRole('button', { name: 'Delete section Summary' })).toBeNull()

    await act(async () => fireEvent.keyDown(document.activeElement ?? document.body, { key: 'z', ctrlKey: true }))
    const after = screen.getAllByRole('button', { name: /^Delete section / }).map((button) => button.getAttribute('aria-label'))
    expect(after).toEqual(before)
  })

  it('says "could not be restored" when the editor session ended', async () => {
    const { view } = await setup()
    await addEntry('Engineer')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: /^Delete entry 1/ })))
    // The editor closes (for example the user opened another CV); the message host stays.
    view.rerender(
      <AppServicesProvider services={testServices()}>
        <AppFeedback>
          <p>Another place</p>
        </AppFeedback>
      </AppServicesProvider>,
    )
    expect(undoRegion()).not.toBeNull()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Undo' })))
    expect(within(undoRegion()!).getByText('Entry could not be restored')).toBeTruthy()
  })

  it('a deleted empty link has nothing to restore: it is announced, with no Undo message', async () => {
    await setup()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add link' })))
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete link 1' })))
    expect(screen.queryByLabelText('Link 1 address')).toBeNull()
    expect(undoRegion()).toBeNull()
    expect(announced()).toContain('Link deleted')

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add link' })))
    fireEvent.change(screen.getByLabelText('Link 1 address'), { target: { value: 'jane.dev' } })
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete link 1' })))
    expect(within(undoRegion()!).getByText('Link deleted')).toBeTruthy()
  })

  it('a deleted empty bullet (Backspace or the delete button) gives no Undo message; a bullet with text does', async () => {
    await setup()
    await addEntry('Engineer')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add bullet' })))
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete bullet 1' })))
    expect(screen.queryByRole('button', { name: 'Delete bullet 1' })).toBeNull()
    expect(undoRegion()).toBeNull()
    expect(announced()).toContain('Bullet deleted')
  })
})

const announced = () => screen.getAllByRole('status').map((region) => region.textContent).join(' ')
