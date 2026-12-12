import { describe, expect, it } from 'vitest'
import { addEntry, addLink, addSection, CURRENT_SCHEMA_VERSION, readCV, sectionDefinitions } from '~/cv'
import { blankCV, entriesOf, NOW } from '~/cv/testing/test-helpers'

const context = { now: NOW, locale: 'en-US' }

describe('readCV', () => {
  it('reads a valid CV back unchanged', () => {
    let cv = addLink(blankCV(), 'https://jane.dev', 'Site')
    for (const definition of sectionDefinitions) cv = addSection(cv, definition.type)
    for (const section of cv.sections) cv = addEntry(cv, section.id)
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
            content: { entries: [null, 3, { id: 'e1', company: 'Acme', bullets: ['Shipped', 4, { text: 'x' }] }] },
          },
        ],
      },
      context,
    )

    expect(cv?.sections).toHaveLength(1)
    expect(cv?.sections[0]).toMatchObject({ id: 's2', type: 'experience', title: 'Experience', visible: true })
    const [entry] = entriesOf(cv!, 's2')
    expect(entry).toMatchObject({ id: 'e1', company: 'Acme', role: '', startDate: null, endDate: null, paragraph: [] })
    expect((entry?.bullets as { text: unknown }[]).map((bullet) => bullet.text)).toEqual([
      [{ text: 'Shipped' }],
      [{ text: 'x' }],
    ])
  })

  it('reads bad dates as no date, free-text dates as dates, and bad language levels as Intermediate', () => {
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
      { startDate: { kind: 'date', year: 2020, month: 3 }, endDate: { kind: 'date', year: 2021, month: null } },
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
})
