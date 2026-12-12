// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { LandingPage } from '~/landing'
import type { TemplatePreview } from '~/landing/template-preview'
import { templatePreviews } from '~/landing/template-previews.gen'

afterEach(cleanup)

function StartLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a href="/cvs/new" className={className}>
      {children}
    </a>
  )
}

const preview = (id: string, name: string): TemplatePreview => ({ id, name, src: `/landing/${id}.webp`, width: 680, height: 962 })

describe('the landing page', () => {
  it('has one primary action: start a CV', () => {
    render(<LandingPage StartLink={StartLink} />)
    const links = screen.getAllByRole('link', { name: /start a cv/i })
    expect(links.length).toBeGreaterThan(0)
    expect(links.every((link) => link.getAttribute('href') === '/cvs/new')).toBe(true)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/real PDF/)
  })

  it('states the privacy promise and what the analytics measure', () => {
    render(<LandingPage StartLink={StartLink} />)
    const privacy = screen.getByRole('region', { name: 'Your CV stays in this browser.' })
    expect(within(privacy).getByText(/Your CVs are saved in the storage of this browser/)).toBeTruthy()
    expect(within(privacy).getByText(/The PDF is made in your browser/)).toBeTruthy()
    expect(within(privacy).getByText(/counts only pages opened and named actions/).textContent).toMatch(
      /No cookies, and never any CV content/,
    )
  })

  it('names the templates of the preview list, so a new template shows with no text change', () => {
    render(
      <LandingPage
        StartLink={StartLink}
        previews={[preview('modern', 'Modern'), preview('classic', 'Classic'), preview('sidebar', 'Sidebar')]}
      />,
    )
    expect(screen.getByText(/Three templates: Modern, Classic and Sidebar\./)).toBeTruthy()
  })

  it('shows real template output as images: the top sheet has a text alternative, the others are decoration', () => {
    render(<LandingPage StartLink={StartLink} previews={[preview('modern', 'Modern'), preview('classic', 'Classic')]} />)
    const images = screen.getAllByRole('img', { hidden: true })
    expect(images[0]!.getAttribute('alt')).toMatch(/example CV .* in the Modern template/)
    expect(images.slice(1).every((image) => image.getAttribute('alt') === '')).toBe(true)
  })

  it('has a generated image for each listed template', async () => {
    const { existsSync } = await import('node:fs')
    const { join } = await import('node:path')
    expect(templatePreviews.length).toBeGreaterThan(0)
    for (const { src } of templatePreviews) expect(existsSync(join(import.meta.dirname, '../../public', src))).toBe(true)
  })
})
