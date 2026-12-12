import { describe, expect, it } from 'vitest'
import { createEmptyContactDetails, monthYear, PRESENT } from '~/cv'
import { cvFileName } from '~/render/file-name'
import { contactItems } from '~/render/format/contact-items'
import { formatDate, formatDateRange } from '~/render/format/dates'
import { displayUrl, doiHref, entryLink, linkHref, linkText, phoneHref } from '~/render/format/links'

describe('formatDate and formatDateRange', () => {
  it('shows month and year, year only, present and kept text', () => {
    expect(formatDate(monthYear(2021, 3))).toBe('Mar 2021')
    expect(formatDate(monthYear(2021))).toBe('2021')
    expect(formatDate(PRESENT)).toBe('Present')
    expect(formatDate({ kind: 'text', text: ' Summer 2019 ' })).toBe('Summer 2019')
  })

  it('joins two dates and leaves out a missing side', () => {
    expect(formatDateRange(monthYear(2021, 3), PRESENT)).toBe('Mar 2021 – Present')
    expect(formatDateRange(monthYear(2021), null)).toBe('2021')
    expect(formatDateRange(null, monthYear(2020, 12))).toBe('Dec 2020')
    expect(formatDateRange(null, null)).toBe('')
  })
})

describe('links', () => {
  it('adds https to a URL with no scheme and keeps other schemes', () => {
    expect(linkHref('github.com/jane')).toBe('https://github.com/jane')
    expect(linkHref('http://example.com')).toBe('http://example.com')
    expect(linkHref('mailto:a@b.c')).toBe('mailto:a@b.c')
    expect(linkHref('  ')).toBe('')
  })

  it('shows the label, or a short URL when there is no label', () => {
    expect(displayUrl('https://www.linkedin.com/in/jane/')).toBe('linkedin.com/in/jane')
    expect(linkText({ url: 'https://github.com/jane', label: '' })).toBe('github.com/jane')
    expect(linkText({ url: 'https://github.com/jane', label: 'GitHub' })).toBe('GitHub')
  })

  it('makes phone and DOI links', () => {
    expect(phoneHref('+44 (20) 7946-0958')).toBe('tel:+442079460958')
    expect(doiHref('10.1000/xyz')).toBe('https://doi.org/10.1000/xyz')
    expect(doiHref('doi: 10.1000/xyz')).toBe('https://doi.org/10.1000/xyz')
  })
})

describe('cvFileName', () => {
  const withName = (name: string) => ({ contactDetails: { ...createEmptyContactDetails(), name } })

  it('comes from the name', () => {
    expect(cvFileName(withName('Jane  Doe'))).toBe('Jane-Doe-CV.pdf')
    expect(cvFileName(withName('Zoë Müller-Lüdenscheidt'))).toBe('Zoë-Müller-Lüdenscheidt-CV.pdf')
  })

  it('removes characters that file systems do not accept', () => {
    expect(cvFileName(withName('Jane/Doe: "CV"?'))).toBe('JaneDoe-CV-CV.pdf')
  })

  it('is CV.pdf when there is no name', () => {
    expect(cvFileName(withName('  '))).toBe('CV.pdf')
  })
})

describe('contactItems', () => {
  it('lists email, phone, location and links in order, and leaves out empty fields', () => {
    const contact = {
      ...createEmptyContactDetails(),
      email: ' jane@example.com ',
      location: 'Leeds',
      links: [
        { id: 'l1', url: 'https://github.com/jane', label: '' },
        { id: 'l2', url: ' ', label: 'Empty' },
      ],
    }
    expect(contactItems(contact)).toEqual([
      { key: 'email', text: 'jane@example.com', href: 'mailto:jane@example.com' },
      { key: 'location', text: 'Leeds' },
      { key: 'l1', text: 'github.com/jane', href: 'https://github.com/jane' },
    ])
  })
})

describe('unsafe link URLs in the render module', () => {
  it.each(['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', 'vbscript:x'])('%s gives no href and no entry link', (url) => {
    expect(linkHref(url)).toBe('')
    expect(entryLink(url)).toBeUndefined()
  })

  it('a safe entry URL gives a link', () => {
    expect(entryLink('jane.dev/app')).toEqual({ href: 'https://jane.dev/app', text: 'jane.dev/app' })
  })

  it('an unsafe contact link is not a contact item', () => {
    const contact = { ...createEmptyContactDetails(), links: [{ id: 'l1', url: 'javascript:alert(1)', label: 'Bad' }] }
    expect(contactItems(contact)).toEqual([])
  })
})
