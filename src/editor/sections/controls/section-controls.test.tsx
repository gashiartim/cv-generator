// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW as NOW, testServices } from '~/app/testing/test-services'
import { createCV, richTextFromPlain, setSummaryText, type CV } from '~/cv'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { EditorSession } from '~/editor/session/EditorSession'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** The editor for a CV with the default sections: Summary, Experience, Education, Skills. */
async function setup(change: (cv: CV) => CV = (cv) => cv) {
  const services = testServices()
  const cv = change(createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
  await services.repository.save(cv)
  render(
    <AppServicesProvider services={services}>
      <AppFeedback>
        <EditorSession cv={cv} />
      </AppFeedback>
    </AppServicesProvider>,
  )
  return { cv, repository: services.repository }
}

/** The titles of the section panels, top to bottom (a section panel has the id `section-<id>`). */
const sectionTitles = () =>
  [...document.querySelectorAll('[id^="section-"] h2')].map((heading) => heading.textContent)

/** The last message of the screen reader announcer (the polite region of `AnnouncerProvider`). */
const announcement = () => document.querySelector('.sr-only[role="status"][aria-live="polite"]')?.textContent

const nextFrame = () => act(async () => void (await new Promise((resolve) => requestAnimationFrame(resolve))))

describe('show / hide a section', () => {
  it('hides a section in the PDF, marks it as hidden in the form and keeps its content', async () => {
    vi.useFakeTimers()
    const { cv, repository } = await setup((current) =>
      setSummaryText(current, sectionOfType(current, 'summary').id, richTextFromPlain('Frontend engineer')),
    )
    const toggle = screen.getByRole('button', { name: 'Show Summary in the PDF' })
    expect(toggle.getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByRole('button', { name: /Summary.*Hidden in the PDF/ })).toBeTruthy()
    expect(screen.getByText('Frontend engineer')).toBeTruthy()
    expect(announcement()).toBe('Summary hidden in the PDF')

    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)))
    const stored = await repository.get(cv.id)
    const summary = stored && sectionOfType(stored, 'summary')
    expect(summary).toMatchObject({ visible: false, content: { text: [{ text: 'Frontend engineer' }] } })

    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    expect(screen.queryByText('Hidden in the PDF')).toBeNull()
  })
})

describe('rename a section', () => {
  function startRename(title: string) {
    fireEvent.click(screen.getByRole('button', { name: `Rename section ${title}` }))
    return screen.getByRole('textbox', { name: 'Section title' }) as HTMLInputElement
  }

  it('saves with Enter and gives the focus back to the rename button', async () => {
    await setup()
    const input = startRename('Experience')
    expect(document.activeElement).toBe(input)
    expect(input.value).toBe('Experience')

    fireEvent.change(input, { target: { value: '  Work history ' } })
    fireEvent.submit(input.form!)
    expect(screen.queryByRole('textbox', { name: 'Section title' })).toBeNull()
    expect(sectionTitles()).toContain('Work history')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Rename section Work history' }))
    expect(announcement()).toBe('Section renamed to Work history')
  })

  it('leaving the field saves and does not pull the focus back to the rename button', async () => {
    await setup()
    const input = startRename('Experience')
    fireEvent.change(input, { target: { value: 'Jobs' } })
    const elsewhere = screen.getByRole('button', { name: 'Rename section Skills' })
    act(() => elsewhere.focus())
    expect(sectionTitles()).toContain('Jobs')
    expect(screen.queryByRole('textbox', { name: 'Section title' })).toBeNull()
    expect(document.activeElement).toBe(elsewhere)
  })

  it('cancels with Escape', async () => {
    await setup()
    const input = startRename('Experience')
    fireEvent.change(input, { target: { value: 'Jobs' } })
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(sectionTitles()).toContain('Experience')
    expect(sectionTitles()).not.toContain('Jobs')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Rename section Experience' }))
  })

  it('gives the default title to an empty title, and resets a title to the default', async () => {
    await setup()
    let input = startRename('Skills')
    fireEvent.change(input, { target: { value: '   ' } })
    fireEvent.submit(input.form!)
    expect(sectionTitles()).toContain('Skills')

    input = startRename('Skills')
    fireEvent.change(input, { target: { value: 'Kompetenzen' } })
    fireEvent.submit(input.form!)
    expect(sectionTitles()).toContain('Kompetenzen')

    startRename('Kompetenzen')
    fireEvent.click(screen.getByRole('button', { name: 'Reset to the default title, Skills' }))
    expect(sectionTitles()).toContain('Skills')
    expect(sectionTitles()).not.toContain('Kompetenzen')
  })
})

describe('reorder sections', () => {
  it('moves a section with the buttons, keeps the focus on it and announces the move', async () => {
    await setup()
    expect(sectionTitles()).toEqual(['Summary', 'Experience', 'Education', 'Skills'])
    expect((screen.getByRole('button', { name: 'Move section Summary up' }) as HTMLButtonElement).disabled).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Move section Summary down' }))
    await nextFrame()
    expect(sectionTitles()).toEqual(['Experience', 'Summary', 'Education', 'Skills'])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move section Summary down' }))
    expect(announcement()).toBe('Section moved to position 2 of 4')

    fireEvent.click(screen.getByRole('button', { name: 'Move section Skills up' }))
    await nextFrame()
    expect(sectionTitles()).toEqual(['Experience', 'Summary', 'Skills', 'Education'])
  })

  it('keeps the contact details above all sections', async () => {
    await setup()
    fireEvent.click(screen.getByRole('button', { name: 'Move section Experience up' }))
    const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)
    expect(headings.indexOf('Contact details')).toBeLessThan(headings.indexOf('Experience'))
    expect(screen.queryByRole('button', { name: /Move contact details/i })).toBeNull()
  })
})

describe('add and delete sections', () => {
  it('deletes a section, announces it and offers its type again', async () => {
    await setup()
    expect(screen.queryByRole('button', { name: 'Add Skills section' })).toBeNull()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete section Skills' })))
    expect(sectionTitles()).toEqual(['Summary', 'Experience', 'Education'])
    expect(announcement()).toBe('Section deleted. Undo is available.')
    expect(screen.getByRole('button', { name: 'Add Skills section' })).toBeTruthy()
  })

  it('offers each section type of the CV one time, adds it at the end, opens it and focuses its first field', async () => {
    await setup()
    expect(screen.queryByRole('button', { name: 'Add Summary section' })).toBeNull()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete section Summary' })))
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add Summary section' })))

    expect(sectionTitles()).toEqual(['Experience', 'Education', 'Skills', 'Summary'])
    expect(screen.getByRole('button', { name: 'Summary', expanded: true }).getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement?.getAttribute('contenteditable')).toBe('true')
    expect(document.activeElement?.getAttribute('aria-labelledby')).toBeTruthy()
    expect(announcement()).toBe('Section Summary added at the end')
    expect(screen.queryByRole('button', { name: 'Add Summary section' })).toBeNull()
  })

  it('adds custom sections with their own title, more than one time', async () => {
    await setup()
    const panel = screen.getByRole('region', { name: 'Add a section' })
    const title = within(panel).getByLabelText('Title of a new custom section') as HTMLInputElement

    fireEvent.change(title, { target: { value: 'Volunteering' } })
    await act(async () => fireEvent.click(within(panel).getByRole('button', { name: 'Add custom section' })))
    expect(sectionTitles()).toContain('Volunteering')
    expect(title.value).toBe('')

    await act(async () => fireEvent.submit(title.form!))
    expect(sectionTitles()).toEqual(['Summary', 'Experience', 'Education', 'Skills', 'Volunteering', 'Custom section'])
  })
})
