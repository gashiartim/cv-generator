import { describe, expect, it } from 'vitest'
import { addEntry, addLink, addSection, CURRENT_SCHEMA_VERSION, readCV, removeEntry, sectionDefinitions, createId } from '~/cv'
import { blankCV, entriesOf, NOW, sequentialIds, testContext } from '~/cv/testing/test-helpers'

const context = testContext('en-US')

describe('readCV', () => {
  it('reads a valid CV back unchanged', () => {
    let cv = addLink(blankCV(), createId, 'https://jane.dev', 'Site')
    for (const definition of sectionDefinitions) cv = addSection(cv, createId, definition.type)
    for (const section of cv.sections) cv = addEntry(cv, createId, section.id)
    const stored = JSON.parse(JSON.stringify(cv))

    expect(readCV(stored, context)).toEqual(cv)
  })

  it.each([null, undefined, 'text', 42, [], true])('returns null for %j', (raw) => {
    expect(readCV(raw, context)).toBeNull()
  })

  it('fills missing fields with defaults', () => {
    const cv = readCV({}, context)

    expect(cv).toMatchObject({
      name: 'My CV',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      createdAt: NOW,
      updatedAt: NOW,
      lastBackupAt: null,
      templateId: 'modern',
      styleOptions: { accentColor: '#2563eb', fontPairId: 'default', density: 'normal' },
      paperSize: 'letter',
      contactDetails: { name: '', links: [], photo: null, showPhoto: false },
      sections: [],
    })
    expect(typeof cv?.id).toBe('string')
  })

  it('replaces fields of the wrong type with defaults', () => {
    const cv = readCV(
      {
        id: 7,
        name: null,
        styleOptions: { accentColor: 'red', density: 'huge' },
        paperSize: 'A3',
        contactDetails: { name: ['x'], email: 'a@b.c', links: 'nope', photo: { dataUrl: '' }, showPhoto: 'yes' },
        sections: 'none',
      },
      context,
    )

    expect(cv).toMatchObject({
      name: 'My CV',
      styleOptions: { accentColor: '#2563eb', density: 'normal' },
      paperSize: 'letter',
      contactDetails: { name: '', email: 'a@b.c', links: [], photo: null, showPhoto: false },
      sections: [],
    })
  })

  it('drops sections of an unknown type and entries that are not objects', () => {
    const cv = readCV(
      {
        sections: [
          { id: 's1', type: 'hobbies', title: 'Hobbies', visible: true, content: {} },
          'junk',
          {
            id: 's2',
            type: 'experience',
            content: { entries: [null, 3, { id: 'e1', company: 'Acme', bullets: ['Shipped', 4, { text: [{ text: 'x' }] }] }] },
          },
        ],
      },
      context,
    )

    expect(cv?.sections).toHaveLength(1)
    expect(cv?.sections[0]).toMatchObject({ id: 's2', type: 'experience', title: 'Experience', visible: true })
    const [entry] = entriesOf(cv!, 's2')
    expect(entry).toMatchObject({ id: 'e1', company: 'Acme', role: '', startDate: null, endDate: null, paragraph: [] })
    expect((entry?.bullets as { text: unknown }[]).map((bullet) => bullet.text)).toEqual([[{ text: 'x' }]])
  })

  it('reads bad dates and old free-text dates as no date, and bad language levels as Intermediate', () => {
    const cv = readCV(
      {
        sections: [
          {
            id: 'e',
            type: 'experience',
            content: {
              entries: [
                { id: 'a', startDate: { kind: 'date', year: 99 }, endDate: { kind: 'present' } },
                { id: 'b', startDate: 'Mar 2020', endDate: { kind: 'date', year: 2021, month: 13 } },
              ],
            },
          },
          { id: 'l', type: 'languages', content: { entries: [{ id: 'x', name: 'French', level: 'expert' }] } },
        ],
      },
      context,
    )!

    expect(entriesOf(cv, 'e').map(({ startDate, endDate }) => ({ startDate, endDate }))).toEqual([
      { startDate: null, endDate: { kind: 'present' } },
      { startDate: null, endDate: { kind: 'date', year: 2021, month: null } },
    ])
    expect(entriesOf(cv, 'l')[0]).toMatchObject({ name: 'French', level: 'intermediate' })
    expect(cv.sections[1]?.content).toMatchObject({ showCefr: false })
  })

  it('drops bad rich text spans and formats', () => {
    const cv = readCV(
      {
        sections: [
          {
            id: 's',
            type: 'summary',
            content: { text: [{ text: 'A', bold: 'yes' }, { nope: 1 }, { text: 'B', italic: true, href: 7 }] },
          },
        ],
      },
      context,
    )!

    expect(cv.sections[0]?.content).toEqual({ text: [{ text: 'A' }, { text: 'B', italic: true }] })
  })

  it('accepts only the current shape: a plain string is not rich text, a bullet or a skill', () => {
    const cv = readCV(
      {
        sections: [
          { id: 's', type: 'summary', content: { text: 'plain' } },
          { id: 'k', type: 'skills', content: { entries: [{ id: 'g', name: 'Web', skills: ['React'] }] } },
        ],
      },
      context,
    )!

    expect(cv.sections[0]?.content).toEqual({ text: [] })
    expect(entriesOf(cv, 'k')[0]?.skills).toEqual([])
  })

  it('gives a repeated id a new id, so a change affects one part only', () => {
    const cv = readCV(
      {
        sections: [
          {
            id: 's',
            type: 'experience',
            content: { entries: [{ id: 'e', company: 'A' }, { id: 'e', company: 'B' }] },
          },
          { id: 's', type: 'summary', content: { text: [] } },
        ],
      },
      context,
    )!

    const [first, second] = entriesOf(cv, 's')
    expect(first?.id).toBe('e')
    expect(second?.id).not.toBe('e')
    expect(cv.sections[1]?.id).not.toBe('s')
    expect(entriesOf(removeEntry(cv, 's', 'e'), 's').map((entry) => entry.company)).toEqual(['B'])
  })

  it('removes unsafe URLs: photo that is not an inline image, link and span schemes other than http, https, mailto', () => {
    const cv = readCV(
      {
        contactDetails: {
          photo: { dataUrl: 'https://host/pixel.png' },
          links: [
            { id: 'a', url: 'javascript:alert(1)' },
            { id: 'b', url: 'https://jane.dev' },
            { id: 'c', url: 'mailto:jane@example.com' },
            { id: 'd', url: 'jane.dev' },
            { id: 'e', url: 'file:///etc/passwd' },
          ],
        },
        sections: [
          {
            id: 's',
            type: 'summary',
            content: {
              text: [
                { text: 'x', href: 'javascript:void(0)' },
                { text: 'y', href: 'HTTPS://ok.dev' },
              ],
            },
          },
        ],
      },
      context,
    )!

    expect(cv.contactDetails.photo).toBeNull()
    expect(cv.contactDetails.links.map((link) => link.url)).toEqual([
      '',
      'https://jane.dev',
      'mailto:jane@example.com',
      'jane.dev',
      '',
    ])
    expect(cv.sections[0]?.content).toEqual({ text: [{ text: 'x' }, { text: 'y', href: 'HTTPS://ok.dev' }] })
  })

  it.each([
    ['data:image/png;base64,iVBORw0KGgo=', true],
    ['data:image/jpeg;base64,/9j/4AAQ', true],
    ['data:image/webp;base64,UklGRg==', true],
    ['data:image/svg+xml;base64,PHN2Zz4=', false],
    ['data:text/html;base64,PGh0bWw+', false],
    ['data:image/png;base64,"onerror', false],
  ])('accepts the photo %s: %s', (dataUrl, accepted) => {
    const cv = readCV({ contactDetails: { photo: { dataUrl } } }, context)!

    expect(cv.contactDetails.photo).toEqual(accepted ? { dataUrl } : null)
  })

  it('uses the given id factory for missing ids', () => {
    const cv = readCV({ sections: [{ type: 'summary' }] }, { ...context, newId: sequentialIds() })!

    expect([cv.id, cv.sections[0]?.id]).toEqual(['id-1', 'id-2'])
  })
})
