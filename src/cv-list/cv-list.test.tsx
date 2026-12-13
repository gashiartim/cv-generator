// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider, type AppServices } from '~/app/app-services'
import { testServices } from '~/app/testing/test-services'
import { createCV, type CV } from '~/cv'
import { CVListScreen, ReturningUserRedirect, StartScreen, type CVLinkProps, type LinkProps } from '~/cv-list'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { AnnouncerProvider } from '~/ui/announcer'
import type { Removal } from '~/ui/removal/removal'
import { RemovalReporterProvider } from '~/ui/removal/removal-reporter'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const CVLink = ({ cvId, ...props }: CVLinkProps) => <a href={`/editor/${cvId}`} {...props} />
const NewCVLink = (props: LinkProps) => <a href="/cvs/new" {...props} />
const CVListLink = (props: LinkProps) => <a href="/cvs" {...props} />

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 0))))

function withServices(services: AppServices, children: ReactNode, removals: Removal[] = []) {
  return (
    <AppServicesProvider services={services}>
      <AnnouncerProvider>
        <RemovalReporterProvider report={(removal) => removals.push(removal)}>{children}</RemovalReporterProvider>
      </AnnouncerProvider>
    </AppServicesProvider>
  )
}

async function setupList(names: Array<[name: string, updatedAt: string]>) {
  const services = testServices()
  const stored: CV[] = []
  for (const [name, updatedAt] of names) {
    const cv = { ...createCV({ now: updatedAt, newId: sequentialIds(name), name }), updatedAt }
    await services.repository.save(cv)
    stored.push(cv)
  }
  const removals: Removal[] = []
  render(withServices(services, <CVListScreen CVLink={CVLink} NewCVLink={NewCVLink} />, removals))
  await settle()
  return { services, stored, removals }
}

const cardNames = () => screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent)

describe('the CV list', () => {
  it('shows each CV with its CV name (a link to its editor) and the date of the last change, the most recent first', async () => {
    await setupList([
      ['Older', '2026-01-01T10:00:00.000Z'],
      ['Newer', '2026-02-01T10:00:00.000Z'],
    ])
    expect(cardNames()).toEqual(['Newer', 'Older'])
    const newer = screen.getByRole('article', { name: 'Newer' })
    expect(within(newer).getByRole('link', { name: 'Newer' }).getAttribute('href')).toMatch(/^\/editor\//)
    expect(within(newer).getByText(/Changed/).querySelector('time')?.getAttribute('dateTime')).toBe(
      '2026-02-01T10:00:00.000Z',
    )
    expect(within(newer).getByTestId('cv-thumbnail')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'New CV' }).getAttribute('href')).toBe('/cvs/new')
  })

  it('shows an empty state with one clear action when there is no CV', async () => {
    await setupList([])
    expect(screen.getByRole('heading', { name: 'No CVs yet' })).toBeTruthy()
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(['Create a CV'])
  })

  it('renames a CV in place: Enter saves, the focus goes back to the Rename button', async () => {
    const { services, stored } = await setupList([['Frontend', '2026-01-01T10:00:00.000Z']])
    fireEvent.click(screen.getByRole('button', { name: 'Rename Frontend' }))
    const input = screen.getByLabelText('CV name')
    expect(document.activeElement).toBe(input)
    fireEvent.change(input, { target: { value: 'Frontend – Acme' } })
    fireEvent.submit(input)
    await settle()

    expect((await services.repository.get(stored[0]!.id))?.name).toBe('Frontend – Acme')
    expect(cardNames()).toEqual(['Frontend – Acme'])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Rename Frontend – Acme' }))
  })

  it('cancels a rename with Escape', async () => {
    await setupList([['Frontend', '2026-01-01T10:00:00.000Z']])
    fireEvent.click(screen.getByRole('button', { name: 'Rename Frontend' }))
    fireEvent.change(screen.getByLabelText('CV name'), { target: { value: 'Other' } })
    fireEvent.keyDown(screen.getByLabelText('CV name'), { key: 'Escape' })
    await settle()
    expect(cardNames()).toEqual(['Frontend'])
  })

  it('duplicates a CV and moves the focus to the copy', async () => {
    const { services } = await setupList([['Frontend', '2026-01-01T10:00:00.000Z']])
    fireEvent.click(screen.getByRole('button', { name: 'Duplicate Frontend' }))
    await settle()
    expect(cardNames()).toEqual(['Frontend (copy)', 'Frontend'])
    expect(await services.repository.list()).toHaveLength(2)
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Frontend (copy)' }))
  })

  it('deletes a CV, reports the removal with a restore that saves it again, and moves the focus to the next CV', async () => {
    const { services, stored, removals } = await setupList([
      ['A', '2026-01-01T10:00:00.000Z'],
      ['B', '2026-02-01T10:00:00.000Z'],
    ])
    services.pendingEdits.write({ cv: stored[1]!, baseUpdatedAt: stored[1]!.updatedAt, writer: 'closed-editor' })
    fireEvent.click(screen.getByRole('button', { name: 'Delete B' }))
    await settle()
    expect(cardNames()).toEqual(['A'])
    // The unsaved changes of its editors are deleted with the CV.
    expect(services.pendingEdits.list(stored[1]!.id)).toEqual([])
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'A' }))
    expect(removals).toHaveLength(1)
    expect(removals[0]).toMatchObject({ noun: 'CV', index: 0 })

    await act(async () => void (await removals[0]!.restore()))
    await settle()
    expect(cardNames()).toEqual(['B', 'A'])
    expect(await services.repository.get(stored[1]!.id)).toEqual(stored[1])
  })

  it('moves the focus to the action of the empty list after the last delete', async () => {
    await setupList([['Only', '2026-01-01T10:00:00.000Z']])
    fireEvent.click(screen.getByRole('button', { name: 'Delete Only' }))
    await settle()
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Create a CV' }))
  })

  describe('Undo of a delete (the real Undo message)', () => {
    async function setupWithUndo(names: string[]) {
      const services = testServices()
      for (const [index, name] of names.entries()) {
        const updatedAt = `2026-0${index + 1}-01T10:00:00.000Z`
        await services.repository.save({ ...createCV({ now: updatedAt, newId: sequentialIds(name), name }), updatedAt })
      }
      render(
        <AppServicesProvider services={services}>
          <AppFeedback>
            <CVListScreen CVLink={CVLink} NewCVLink={NewCVLink} />
          </AppFeedback>
        </AppServicesProvider>,
      )
      await settle()
    }

    async function deleteAndUndo(name: string) {
      fireEvent.click(screen.getByRole('button', { name: `Delete ${name}` }))
      await settle()
      const undo = within(screen.getByRole('region', { name: 'Undo' })).getByRole('button', { name: 'Undo' })
      undo.focus()
      fireEvent.click(undo)
      await settle()
      await settle()
    }

    it('moves the focus to the restored CV after the last CV is deleted (the empty-list action is gone)', async () => {
      await setupWithUndo(['Only'])
      await deleteAndUndo('Only')

      expect(cardNames()).toEqual(['Only'])
      expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Only' }))
    })

    it('moves the focus to the restored CV when other CVs stay in the list', async () => {
      await setupWithUndo(['A', 'B'])
      await deleteAndUndo('B')

      expect(cardNames()).toEqual(['B', 'A'])
      expect(document.activeElement).toBe(screen.getByRole('link', { name: 'B' }))
    })
  })

  it('shows the changes of another tab (save, delete) and does not crash on a CV deleted there', async () => {
    const { services, stored } = await setupList([['Frontend', '2026-01-01T10:00:00.000Z']])
    const cv = stored[0]!

    // Another tab renames it and tells the change feed.
    await services.repository.save({ ...cv, name: 'Renamed elsewhere', updatedAt: '2026-03-01T10:00:00.000Z' })
    act(() => services.changes.publish({ cvId: cv.id, updatedAt: '2026-03-01T10:00:00.000Z' }))
    await settle()
    expect(cardNames()).toEqual(['Renamed elsewhere'])

    // Another tab deletes it, with no notice yet: a rename here finds it missing.
    await services.repository.delete(cv.id)
    fireEvent.click(screen.getByRole('button', { name: 'Rename Renamed elsewhere' }))
    fireEvent.change(screen.getByLabelText('CV name'), { target: { value: 'New name' } })
    fireEvent.submit(screen.getByLabelText('CV name'))
    await settle()
    expect(screen.getByRole('alert').textContent).toMatch(/deleted in another tab/)
    expect(screen.getByRole('heading', { name: 'No CVs yet' })).toBeTruthy()
    expect(await services.repository.list()).toEqual([])
  })

  it('does not rename over a change that another tab saved', async () => {
    const { services, stored } = await setupList([['Frontend', '2026-01-01T10:00:00.000Z']])
    await services.repository.save({ ...stored[0]!, updatedAt: '2026-03-01T10:00:00.000Z' })
    fireEvent.click(screen.getByRole('button', { name: 'Rename Frontend' }))
    fireEvent.change(screen.getByLabelText('CV name'), { target: { value: 'New name' } })
    fireEvent.submit(screen.getByLabelText('CV name'))
    await settle()
    expect(screen.getByRole('alert').textContent).toMatch(/changed in another tab/)
    expect((await services.repository.get(stored[0]!.id))?.name).toBe('Frontend')
  })
})

describe('the thumbnails', () => {
  it('render page 1 of each CV one at a time', async () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const services = testServices()
    const pending: Array<() => void> = []
    services.renderer.render = vi.fn(
      () => new Promise<Uint8Array>((resolve) => pending.push(() => resolve(new Uint8Array([1])))),
    )
    for (const name of ['A', 'B', 'C']) await services.repository.save(createCV({ now: '2026-01-01T00:00:00.000Z', newId: sequentialIds(name), name }))
    render(withServices(services, <CVListScreen CVLink={CVLink} NewCVLink={NewCVLink} />))
    await settle()

    expect(services.renderer.render).toHaveBeenCalledTimes(1)
    pending.shift()!()
    await settle()
    expect(services.renderer.render).toHaveBeenCalledTimes(2)
    expect(screen.getAllByTestId('cv-thumbnail').filter((box) => box.dataset.state === 'drawn')).toHaveLength(1)
  })
})

describe('the start screen', () => {
  it.each([
    ['Blank CV', 'My CV', ''],
    ['Example CV', 'Example CV', 'Jane Doe'],
  ])('stores a new CV from "%s" and opens it', async (choice, name, contactName) => {
    const services = testServices()
    const created: string[] = []
    render(withServices(services, <StartScreen onCreated={(id) => created.push(id)} CVListLink={CVListLink} />))
    await settle()
    expect(screen.queryByRole('link', { name: 'Your CVs' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${choice}`) }))
    await settle()
    const [cv] = await services.repository.list()
    expect(created).toEqual([cv?.id])
    expect(cv?.name).toBe(name)
    expect(cv?.contactDetails.name).toBe(contactName)
    expect(cv?.paperSize).toBe('a4')
  })

  it('gives the example CV the paper size of the locale', async () => {
    const services = testServices({ locale: 'en-US' })
    render(withServices(services, <StartScreen onCreated={() => undefined} CVListLink={CVListLink} />))
    fireEvent.click(screen.getByRole('button', { name: /^Example CV/ }))
    await settle()
    expect((await services.repository.list())[0]?.paperSize).toBe('letter')
  })

  it('shows the way back to the CV list when the user has CVs', async () => {
    const services = testServices()
    await services.repository.save(createCV({ now: '2026-01-01T00:00:00.000Z', newId: sequentialIds() }))
    render(withServices(services, <StartScreen onCreated={() => undefined} CVListLink={CVListLink} />))
    await settle()
    expect(screen.getByRole('link', { name: 'Your CVs' }).getAttribute('href')).toBe('/cvs')
  })
})

describe('ReturningUserRedirect', () => {
  it('sends a returning user (with CVs) to the CV list, and keeps a visitor with no CVs on the page', async () => {
    const visitor = testServices()
    const onVisitor = vi.fn()
    render(withServices(visitor, <ReturningUserRedirect onReturning={onVisitor} />))
    await settle()
    expect(onVisitor).not.toHaveBeenCalled()
    cleanup()

    const returning = testServices()
    await returning.repository.save(createCV({ now: '2026-01-01T00:00:00.000Z', newId: sequentialIds() }))
    const onReturning = vi.fn()
    render(withServices(returning, <ReturningUserRedirect onReturning={onReturning} />))
    await settle()
    expect(onReturning).toHaveBeenCalledTimes(1)
  })
})
