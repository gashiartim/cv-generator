// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { FormTab } from '~/editor/shell/form-panels'
import { FormTabs } from '~/editor/shell/FormTabs'

afterEach(cleanup)

const part = (text: string) => () => <p>{text}</p>

const tabs: FormTab[] = [
  { id: 'a', label: 'Content', panels: [part('Contact details'), part('Sections')] },
  { id: 'b', label: 'Template and style', panels: [part('Templates')] },
  { id: 'c', label: 'Hints', panels: [part('No hints')] },
]

describe('the form tabs', () => {
  it('shows the first tab, keeps the other panels in the page (hidden), and has one Tab stop', () => {
    render(<FormTabs tabs={tabs} />)
    const [content, style, hints] = screen.getAllByRole('tab')
    expect(content!.getAttribute('aria-selected')).toBe('true')
    expect([content, style, hints].map((tab) => tab!.tabIndex)).toEqual([0, -1, -1])
    expect(screen.getByRole('tabpanel', { name: 'Content' }).textContent).toBe('Contact detailsSections')
    expect(screen.getByText('Templates').closest('[hidden]')).not.toBeNull()
  })

  it('moves with the arrow keys, Home and End, and selects on click', () => {
    render(<FormTabs tabs={tabs} />)
    const tablist = screen.getByRole('tablist', { name: 'Form' })
    const selected = () => screen.getAllByRole('tab').find((tab) => tab.getAttribute('aria-selected') === 'true')!.textContent

    fireEvent.keyDown(tablist, { key: 'ArrowRight' })
    expect(selected()).toBe('Template and style')
    expect(document.activeElement?.textContent).toBe('Template and style')
    fireEvent.keyDown(tablist, { key: 'End' })
    expect(selected()).toBe('Hints')
    fireEvent.keyDown(tablist, { key: 'ArrowRight' })
    expect(selected()).toBe('Content')
    fireEvent.keyDown(tablist, { key: 'Home' })
    expect(selected()).toBe('Content')

    fireEvent.click(screen.getByRole('tab', { name: 'Hints' }))
    expect(screen.getByRole('tabpanel', { name: 'Hints' }).textContent).toBe('No hints')
  })
})
