// @vitest-environment happy-dom
import { act, cleanup, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { addSection, type CV } from '~/cv'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { renderSections } from '~/editor/sections/testing/render-sections'

afterEach(cleanup)

function languagesOf(cv: CV) {
  const section = sectionOfType(cv, 'languages')
  if (section.type !== 'languages') throw new Error('not languages')
  return section.content
}

const withLanguages = (cv: CV, newId: () => string) => addSection(cv, newId, 'languages')

describe('the Languages editor', () => {
  it('adds a language with a name and a level from the fixed list', async () => {
    const { panel, current } = await renderSections(withLanguages)
    await act(async () => fireEvent.click(panel('languages').getByRole('button', { name: 'Add language' })))
    const name = panel('languages').getByLabelText('Language')
    expect(document.activeElement).toBe(name)
    fireEvent.change(name, { target: { value: 'German' } })

    const level = panel('languages').getByLabelText('Level') as HTMLSelectElement
    expect([...level.options].map((option) => option.text)).toEqual([
      'Native (C2)',
      'Fluent (C1)',
      'Advanced (B2)',
      'Intermediate (B1)',
      'Basic (A2)',
    ])
    fireEvent.change(level, { target: { value: 'fluent' } })
    expect(languagesOf(current()).entries).toEqual([expect.objectContaining({ name: 'German', level: 'fluent' })])
    expect(panel('languages').getByRole('heading', { name: /German\s*Fluent/ })).toBeTruthy()
  })

  it('the section option shows the CEFR code in place of the level name', async () => {
    const { panel, current } = await renderSections(withLanguages)
    await act(async () => fireEvent.click(panel('languages').getByRole('button', { name: 'Add language' })))
    fireEvent.change(panel('languages').getByLabelText('Language'), { target: { value: 'German' } })
    fireEvent.click(panel('languages').getByLabelText('Show CEFR codes in place of level names'))
    expect(languagesOf(current()).showCefr).toBe(true)
    expect(panel('languages').getByRole('heading', { name: /German\s*B1/ })).toBeTruthy()
  })
})
