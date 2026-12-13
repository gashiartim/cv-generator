// @vitest-environment happy-dom
import { act, cleanup, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { addSection, type CV } from '~/cv'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { renderSections } from '~/editor/sections/testing/render-sections'

afterEach(cleanup)

function customOf(cv: CV) {
  const section = sectionOfType(cv, 'custom')
  if (section.type !== 'custom') throw new Error('not custom')
  return section
}

const withCustom = (cv: CV, newId: () => string) => addSection(cv, newId, 'custom', 'Volunteering')

describe('the custom section editor', () => {
  it('shows for a custom section in the CV and renames its title', async () => {
    const { panel, current } = await renderSections(withCustom)
    const title = panel('custom').getByLabelText('Section title') as HTMLInputElement
    expect(title.value).toBe('Volunteering')
    fireEvent.change(title, { target: { value: 'Awards' } })
    expect(customOf(current()).title).toBe('Awards')
  })

  it('an empty title goes back to the default title when the field loses focus', async () => {
    const { panel, current } = await renderSections(withCustom)
    const title = panel('custom').getByLabelText('Section title')
    fireEvent.change(title, { target: { value: '' } })
    fireEvent.blur(title)
    expect(customOf(current()).title).toBe('Custom section')
  })

  it('adds an entry with a title, an optional subtitle, one date, a paragraph and bullets', async () => {
    const { panel, current } = await renderSections(withCustom)
    await act(async () => fireEvent.click(panel('custom').getByRole('button', { name: 'Add entry' })))
    const entryTitle = panel('custom').getByLabelText('Title')
    expect(document.activeElement).toBe(entryTitle)
    fireEvent.change(entryTitle, { target: { value: 'Mentor' } })
    fireEvent.change(panel('custom').getByLabelText('Subtitle (optional)'), { target: { value: 'Code Club' } })
    const [year] = panel('custom').getAllByLabelText('Year')
    fireEvent.change(year!, { target: { value: '2024' } })
    await act(async () => fireEvent.click(panel('custom').getByRole('button', { name: 'Add bullet' })))

    const entry = customOf(current()).content.entries[0]!
    expect(entry).toMatchObject({
      title: 'Mentor',
      subtitle: 'Code Club',
      startDate: { kind: 'date', year: 2024, month: null },
      endDate: null,
    })
    expect(entry.bullets).toHaveLength(1)
    expect(panel('custom').getByLabelText('Description (optional)')).toBeTruthy()
    expect(panel('custom').getByRole('heading', { name: /Mentor, Code Club\s*2024/ })).toBeTruthy()
  })
})
