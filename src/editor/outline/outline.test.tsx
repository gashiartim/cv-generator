// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW as NOW, testServices } from '~/app/testing/test-services'
import { createCV, moveSection, renameSection, setSectionVisible, type CV } from '~/cv'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { outlineItems } from '~/editor/outline/outline-items'
import { EditorSession } from '~/editor/session/EditorSession'
import { CONTACT_DETAILS_ANCHOR, sectionAnchor } from '~/editor/shell/anchors'

afterEach(cleanup)

async function open(makeCV: (services: ReturnType<typeof testServices>) => CV) {
  const services = testServices()
  const cv = makeCV(services)
  await services.repository.save(cv)
  render(
    <AppServicesProvider services={services}>
      <AppFeedback>
        <EditorSession cv={cv} />
      </AppFeedback>
    </AppServicesProvider>,
  )
  return cv
}

const outline = () => screen.getByRole('navigation', { name: 'Outline' })
const panelToggle = (anchor: string) => document.getElementById(anchor)!.querySelector<HTMLElement>('button[aria-expanded]')!

describe('outlineItems', () => {
  it('lists the Contact details, then each Section in the CV order, with hidden ones marked', () => {
    let cv = createCV({ now: NOW, locale: 'en-GB', newId: testServices().newId })
    const skills = sectionOfType(cv, 'skills')
    cv = setSectionVisible(cv, skills.id, false)
    cv = moveSection(cv, skills.id, 0)

    const items = outlineItems(cv.sections)
    expect(items[0]).toEqual({ anchor: CONTACT_DETAILS_ANCHOR, title: 'Contact details', hidden: false })
    expect(items[1]).toEqual({ anchor: sectionAnchor(skills.id), title: skills.title, hidden: true })
    expect(items.slice(1).map((item) => item.anchor)).toEqual(cv.sections.map((section) => sectionAnchor(section.id)))
  })
})

describe('the Outline', () => {
  it('is a list of buttons at the top of the Content tab, with the Section titles as the user named them', async () => {
    const cv = await open((services) => {
      const base = createCV({ now: NOW, locale: 'en-GB', newId: services.newId })
      const withTitle = renameSection(base, sectionOfType(base, 'experience').id, 'Berufserfahrung')
      return setSectionVisible(withTitle, sectionOfType(withTitle, 'summary').id, false)
    })
    const content = screen.getByRole('tabpanel', { name: 'Content' })
    expect(content.firstElementChild).toBe(outline())

    const names = within(outline())
      .getAllByRole('button')
      .map((button) => button.textContent)
    expect(names[0]).toBe('Contact details')
    expect(names).toContain('Berufserfahrung')
    expect(names).toContain('Summary(hidden)')
    expect(names).toHaveLength(cv.sections.length + 1)
  })

  it('opens a closed Section, focuses its title and scrolls it to the top', async () => {
    const cv = await open((services) => createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
    const experience = sectionOfType(cv, 'experience')
    const toggle = panelToggle(sectionAnchor(experience.id))
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')

    const panel = document.getElementById(sectionAnchor(experience.id))!
    const scrolls: unknown[] = []
    panel.scrollIntoView = (options) => scrolls.push(options)

    fireEvent.click(within(outline()).getByRole('button', { name: experience.title }))
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(toggle)
    expect(scrolls).toEqual([{ block: 'start' }])
  })

  it('moves to the Contact details', async () => {
    await open((services) => createCV({ now: NOW, locale: 'en-GB', newId: services.newId }))
    fireEvent.click(within(outline()).getByRole('button', { name: 'Contact details' }))
    expect(document.activeElement).toBe(panelToggle(CONTACT_DETAILS_ANCHOR))
  })
})
