// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { testServices } from '~/app/testing/test-services'
import { addSection, createCV, monthYear, PRESENT, richTextFromPlain, type CV, type SectionType } from '~/cv'
import { entriesOf, sectionOfType } from '~/cv/testing/test-helpers'
import { findSectionEditor } from '~/editor/sections/registry'
import { createEditorStore } from '~/editor/state/editor-store'
import { EditorStoreProvider, useCVSelector } from '~/editor/state/editor-store-context'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'

afterEach(cleanup)

type EntryType = 'education' | 'projects' | 'certifications' | 'publications'

/** Renders the editor of one section type, as the shell does, over a real editor store. */
function setup(type: EntryType) {
  const services = testServices()
  let cv: CV = createCV({ now: '2026-01-01T00:00:00.000Z', locale: 'en-GB', newId: services.newId })
  cv = cv.sections.some((section) => section.type === type) ? cv : addSection(cv, services.newId, type)
  const store = createEditorStore({ cv, ...services })
  const editor = findSectionEditor(type)!
  function Harness() {
    const section = useCVSelector((current) => sectionOfType(current, type))
    return <editor.Editor section={section as never} />
  }
  render(
    <AppServicesProvider services={services}>
      <AppFeedback>
        <EditorStoreProvider store={store}>
          <Harness />
        </EditorStoreProvider>
      </AppFeedback>
    </AppServicesProvider>,
  )
  const entries = () => entriesOf(store.state.get().cv, sectionOfType(store.state.get().cv, type).id)
  return { entries }
}

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

function typeDate(group: string, year: string, month?: string) {
  const fields = within(screen.getByRole('group', { name: group }))
  if (month) fireEvent.change(fields.getByLabelText('Month (optional)'), { target: { value: month } })
  fireEvent.change(fields.getByLabelText('Year'), { target: { value: year } })
}

function typeRichText(name: string, text: string) {
  const box = screen.getByRole('textbox', { name })
  box.textContent = text
  fireEvent.input(box)
}

const add = (name: string) => act(async () => void fireEvent.click(screen.getByRole('button', { name })))

describe('every section type with an entry form is registered', () => {
  it.each<SectionType>(['education', 'projects', 'certifications', 'publications'])('%s', (sectionType) => {
    expect(findSectionEditor(sectionType)?.type).toBe(sectionType)
  })
})

describe('Education', () => {
  it('has an input for each field of an entry', async () => {
    const { entries } = setup('education')
    expect(screen.getByText(/No education yet/)).toBeTruthy()
    await add('Add education')
    expect(document.activeElement).toBe(screen.getByLabelText('Degree'))
    type('Degree', 'BSc')
    type('Field of study', 'Computer Science')
    type('School', 'MIT')
    type('Location', 'Boston')
    typeDate('Start date', '2015', '9')
    typeDate('End date', '2019', '6')
    type('Grade (optional)', 'First class')
    typeRichText('Description (optional)', 'Thesis on compilers')
    await add('Add bullet')
    typeRichText('Bullet 1 of 1', 'Led the student society')
    expect(entries()).toMatchObject([
      {
        degree: 'BSc',
        field: 'Computer Science',
        school: 'MIT',
        location: 'Boston',
        startDate: monthYear(2015, 9),
        endDate: monthYear(2019, 6),
        grade: 'First class',
        paragraph: richTextFromPlain('Thesis on compilers'),
        bullets: [{ text: richTextFromPlain('Led the student society') }],
      },
    ])
    expect(screen.getByRole('heading', { name: /BSc, MIT/ })).toBeTruthy()
  })

  it('can mark the study as still going', async () => {
    const { entries } = setup('education')
    await add('Add education')
    fireEvent.click(screen.getByLabelText('I still study here'))
    expect(entries()[0]!.endDate).toEqual(PRESENT)
  })
})

describe('Projects', () => {
  it('has an input for each field of an entry, and the paragraph and the link are optional', async () => {
    const { entries } = setup('projects')
    await add('Add project')
    expect(screen.getByLabelText('Link (optional)')).toBeTruthy()
    type('Project name', 'CraftCV')
    expect(entries()[0]).toMatchObject({ name: 'CraftCV', url: '', paragraph: [], bullets: [] })

    type('Your role (optional)', 'Maintainer')
    type('Link (optional)', 'github.com/jane/craftcv')
    typeDate('Start date', '2024')
    fireEvent.click(screen.getByLabelText('This project is ongoing'))
    typeRichText('Description (optional)', 'A CV builder')
    await add('Add bullet')
    typeRichText('Bullet 1 of 1', 'Reached 1,000 users')
    expect(entries()).toMatchObject([
      {
        name: 'CraftCV',
        role: 'Maintainer',
        url: 'github.com/jane/craftcv',
        startDate: monthYear(2024, null),
        endDate: PRESENT,
        paragraph: richTextFromPlain('A CV builder'),
        bullets: [{ text: richTextFromPlain('Reached 1,000 users') }],
      },
    ])
  })
})

describe('Certifications', () => {
  it('has an input for each field of an entry', async () => {
    const { entries } = setup('certifications')
    await add('Add certification')
    type('Certification name', 'AWS Solutions Architect')
    type('Issuer', 'Amazon')
    typeDate('Date', '2023', '5')
    type('Credential ID (optional)', 'ABC-123')
    type('Link (optional)', 'credly.com/badges/abc')
    expect(entries()).toMatchObject([
      {
        name: 'AWS Solutions Architect',
        issuer: 'Amazon',
        date: monthYear(2023, 5),
        credentialId: 'ABC-123',
        url: 'credly.com/badges/abc',
      },
    ])
  })
})

describe('Publications', () => {
  it('has an input for each field of an entry', async () => {
    const { entries } = setup('publications')
    await add('Add publication')
    type('Title', 'Fast parsing')
    type('Authors', 'Jane Doe, John Smith')
    type('Journal, conference or publisher', 'JACM')
    typeDate('Date', '2022', '11')
    type('DOI (optional)', '10.1000/xyz123')
    type('Link (optional)', 'example.org/paper')
    expect(entries()).toMatchObject([
      {
        title: 'Fast parsing',
        authors: 'Jane Doe, John Smith',
        venue: 'JACM',
        date: monthYear(2022, 11),
        doi: '10.1000/xyz123',
        url: 'example.org/paper',
      },
    ])
  })
})

describe('the entry list of each type: add, reorder, delete', () => {
  it.each([
    ['certifications', 'Add certification', 'Certification name', 'certification'],
    ['publications', 'Add publication', 'Title', 'publication'],
  ] as const)('%s: reorders with the move buttons and deletes with the focus on the add button', async (sectionType, addLabel, first, noun) => {
    const { entries } = setup(sectionType)
    await add(addLabel)
    type(first, 'One')
    await add(addLabel)
    fireEvent.change(screen.getAllByLabelText(first).at(-1)!, { target: { value: 'Two' } })
    expect(entries().map((entry) => entry.name ?? entry.title)).toEqual(['One', 'Two'])

    await act(async () => void fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Move ${noun} 2 .* up$`) })))
    expect(entries().map((entry) => entry.name ?? entry.title)).toEqual(['Two', 'One'])
    const Noun = noun.charAt(0).toUpperCase() + noun.slice(1)
    expect(screen.getByText(`${Noun} moved to position 1 of 2`)).toBeTruthy()

    await act(async () => void fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Delete ${noun} 1 `) })))
    expect(entries().map((entry) => entry.name ?? entry.title)).toEqual(['One'])
    expect(screen.getByText(`${Noun} deleted`)).toBeTruthy()
  })
})
