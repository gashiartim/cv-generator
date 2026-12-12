// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW as NOW, testServices } from '~/app/testing/test-services'
import {
  addBullet,
  addEntry,
  addSection,
  createCV,
  richTextFromPlain,
  setSummaryText,
  updateContactDetails,
  updateEntry,
  type CV,
} from '~/cv'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { EditorSession } from '~/editor/session/EditorSession'

afterEach(cleanup)

/** A CV with a summary and an email, and two Experience entries with no bullets. */
function cvWithTwoJobs(services: ReturnType<typeof testServices>): { cv: CV } {
  const base = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
  const sectionId = sectionOfType(base, 'experience').id
  let cv = updateContactDetails(base, { email: 'jane@example.dev' })
  cv = setSummaryText(cv, sectionOfType(cv, 'summary').id, richTextFromPlain('Engineer.'))
  for (const [role, company] of [
    ['Engineer', 'Acme'],
    ['Lead', 'Beta'],
  ] as const) {
    cv = addEntry(cv, services.newId, sectionId)
    const entries = (sectionOfType(cv, 'experience').content as { entries: Array<{ id: string }> }).entries
    const entryId = entries.at(-1)!.id
    cv = updateEntry(cv, sectionId, 'experience', entryId, { role, company })
  }
  return { cv }
}

async function open(
  cv: CV | ((services: ReturnType<typeof testServices>) => CV),
  overrides: Parameters<typeof testServices>[0] = {},
) {
  const services = testServices(overrides)
  const value = typeof cv === 'function' ? cv(services) : cv
  await services.repository.save(value)
  render(
    <AppServicesProvider services={services}>
      <AppFeedback>
        <EditorSession cv={value} />
      </AppFeedback>
    </AppServicesProvider>,
  )
  return { services, cv: value }
}

const panelToggle = () => screen.getByRole('button', { name: /^Hints/ })

describe('the Hints panel', () => {
  it('shows the hints of a blank CV and their count, also when the panel is closed', async () => {
    await open((services) => createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
    expect(panelToggle().textContent).toContain('2 hints')
    expect(screen.getByText(/Add an email or a phone number/)).toBeTruthy()
    expect(screen.getByText(/section is empty/)).toBeTruthy()

    fireEvent.click(panelToggle())
    expect(panelToggle().getAttribute('aria-expanded')).toBe('false')
    expect(panelToggle().textContent).toContain('2 hints')
  })

  it('shows a short positive message when there are no hints', async () => {
    await open((services) => {
      const { cv } = cvWithTwoJobs(services)
      let next = cv
      for (const entry of (sectionOfType(cv, 'experience').content as { entries: Array<{ id: string }> }).entries) {
        next = addBullet(next, services.newId, sectionOfType(cv, 'experience').id, entry.id, richTextFromPlain('Did it'))
      }
      return next
    })
    expect(panelToggle().textContent).toContain('No hints')
    expect(screen.getByText('No hints. Your CV looks good.')).toBeTruthy()
  })

  it('moves the focus to the email field from the contact details hint', async () => {
    await open((services) => createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
    fireEvent.click(screen.getByRole('button', { name: /^Go to Contact details/ }))
    expect(document.activeElement).toBe(screen.getByLabelText('Email'))
  })

  it('opens the closed section and the closed entry, and focuses the first field of the entry', async () => {
    await open((services) => cvWithTwoJobs(services).cv)
    expect(screen.getByText(/"Lead, Beta" in Experience has no bullets/)).toBeTruthy()

    // Close the Experience section; the second entry is closed too (two entries).
    const sectionToggle = screen.getByRole('button', { name: 'Experience' })
    fireEvent.click(sectionToggle)
    expect(sectionToggle.getAttribute('aria-expanded')).toBe('false')
    const secondRole = screen.getAllByLabelText('Role')[1]!
    expect(secondRole.closest('[hidden]')).not.toBeNull()

    await act(async () => fireEvent.click(screen.getByRole('button', { name: /^Go to Lead, Beta/ })))
    expect(sectionToggle.getAttribute('aria-expanded')).toBe('true')
    expect(secondRole.closest('[hidden]')).toBeNull()
    expect(document.activeElement).toBe(secondRole)
  })

  it('does not announce a change in the hints: the list is not in a live region', async () => {
    await open((services) => createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
    const region = '[aria-live], [role="status"], [role="alert"], [role="log"]'
    expect(screen.getByText(/Add an email or a phone number/).closest(region)).toBeNull()
    expect(panelToggle().closest(region)).toBeNull()
  })

  it('updates while the user edits, and never blocks the download', async () => {
    const { services } = await open((services) => createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
    expect(screen.getByText(/Add an email or a phone number/)).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jane@example.dev' } })
    expect(screen.queryByText(/Add an email or a phone number/)).toBeNull()
    expect(panelToggle().textContent).toContain('1 hint')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Download PDF' })))
    expect(services.savePdf).toHaveBeenCalled()
  })

  it('shows the page count hint with no link, because it is about the whole CV', async () => {
    const reader = {
      open: async () => ({
        pageCount: 3,
        rasterizePage: async () => document.createElement('canvas'),
        destroy: () => undefined,
      }),
    }
    await open(
      (current) => addSection(createCV({ now: NOW, locale: 'en-GB', newId: current.newId }), current.newId, 'projects'),
      { reader },
    )
    const message = await screen.findByText(/The CV has 3 pages/)
    const item = message.closest('li')!
    expect(within(item).queryByRole('button')).toBeNull()
  })
})
