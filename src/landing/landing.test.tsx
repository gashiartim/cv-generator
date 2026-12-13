// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

const preview = (id: string, name: string, showsPhoto = false): TemplatePreview => ({ id, name, showsPhoto, src: `/landing/${id}.webp`, width: 680, height: 962 })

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
    const analytics = within(privacy).getByText(/counts pages opened and named actions/).textContent
    expect(analytics).toMatch(/keeps the browser, operating system and device type, and the country, region and city/)
    expect(analytics).toMatch(/It does not keep the IP address\./)
    expect(analytics).toMatch(
      /No cookies and never any CV content\. When your browser sends Do Not Track or Global Privacy Control, nothing is counted\./,
    )
  })

  it('names the templates of the preview list, so a new template shows with no text change', () => {
    render(
      <LandingPage
        StartLink={StartLink}
        previews={[preview('modern', 'Modern'), preview('classic', 'Classic'), preview('sidebar', 'Sidebar', true)]}
      />,
    )
    expect(screen.getByText(/Three templates: Modern, Classic and Sidebar\./)).toBeTruthy()
    expect(screen.getByText(/Add a photo if you want one: only the Sidebar template shows it\./)).toBeTruthy()
  })

  it('says nothing about a photo when no template shows one', () => {
    render(<LandingPage StartLink={StartLink} previews={[preview('modern', 'Modern'), preview('classic', 'Classic')]} />)
    expect(screen.queryByText(/photo/)).toBeNull()
  })

  it('shows real template output as images: the top sheet has a text alternative, the others are decoration', () => {
    render(<LandingPage StartLink={StartLink} previews={[preview('modern', 'Modern'), preview('classic', 'Classic')]} />)
    const images = screen.getAllByRole('img', { hidden: true })
    expect(images[0]!.getAttribute('alt')).toMatch(/example CV .* in the Modern template/)
    expect(images.slice(1).every((image) => image.getAttribute('alt') === '')).toBe(true)
  })

  it('shows the selected template on the stage', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), media: query }))
    render(<LandingPage StartLink={StartLink} previews={[preview('modern', 'Modern'), preview('classic', 'Classic')]} />)
    const group = screen.getByRole('group', { name: 'Template' })
    expect(within(group).getByRole<HTMLInputElement>('radio', { name: 'Modern' }).checked).toBe(true)

    fireEvent.click(within(group).getByRole('radio', { name: 'Classic' }))

    expect(screen.getAllByRole('img')[0]!.getAttribute('alt')).toMatch(/in the Classic template/)
    vi.unstubAllGlobals()
  })

  it('has no template switch with one template', () => {
    render(<LandingPage StartLink={StartLink} previews={[preview('modern', 'Modern')]} />)
    expect(screen.queryByRole('group', { name: 'Template' })).toBeNull()
  })

  it('has a generated image for each listed template', async () => {
    const { existsSync } = await import('node:fs')
    const { join } = await import('node:path')
    expect(templatePreviews.length).toBeGreaterThan(0)
    for (const { src } of templatePreviews) expect(existsSync(join(import.meta.dirname, '../../public', src))).toBe(true)
  })
})
