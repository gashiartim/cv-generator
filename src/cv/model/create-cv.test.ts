import { describe, expect, it } from 'vitest'
import { createCV, CURRENT_SCHEMA_VERSION, defaultPaperSize, createId } from '~/cv'
import { NOW, sequentialIds } from '~/cv/testing/test-helpers'

describe('createCV', () => {
  it('creates a blank CV of the current schema version', () => {
    const cv = createCV({ newId: createId, now: NOW, locale: 'de-DE' })

    expect(cv).toMatchObject({
      name: 'My CV',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      createdAt: NOW,
      updatedAt: NOW,
      lastBackupAt: null,
      templateId: 'modern',
      styleOptions: { accentColor: '#2563eb', fontPairId: 'default', density: 'normal' },
      paperSize: 'a4',
      contactDetails: {
        name: '',
        professionalTitle: '',
        email: '',
        phone: '',
        location: '',
        links: [],
        photo: null,
        showPhoto: false,
      },
    })
    expect(cv.id).not.toBe('')
  })

  it('has the default sections, visible, with default titles and no content', () => {
    const cv = createCV({ newId: createId, now: NOW })

    expect(cv.sections.map((section) => [section.type, section.title, section.visible])).toEqual([
      ['summary', 'Summary', true],
      ['experience', 'Experience', true],
      ['education', 'Education', true],
      ['skills', 'Skills', true],
    ])
    expect(cv.sections[0]?.content).toEqual({ text: [] })
    expect(cv.sections[1]?.content).toEqual({ entries: [] })
  })

  it('accepts a CV name', () => {
    expect(createCV({ newId: createId, now: NOW, name: 'Frontend – Acme' }).name).toBe('Frontend – Acme')
  })

  it('makes all ids with the given id factory', () => {
    const cv = createCV({ now: NOW, newId: sequentialIds() })

    expect([cv.id, ...cv.sections.map((section) => section.id)]).toEqual(['id-1', 'id-2', 'id-3', 'id-4', 'id-5'])
  })

  it('gives each CV a different id', () => {
    expect(createCV({ newId: createId, now: NOW }).id).not.toBe(createCV({ newId: createId, now: NOW }).id)
  })
})

describe('defaultPaperSize', () => {
  it.each([
    ['en-US', 'letter'],
    ['en-CA', 'letter'],
    ['fr-CA', 'letter'],
    ['en', 'letter'],
    ['en-GB', 'a4'],
    ['de-DE', 'a4'],
    ['sq-XK', 'a4'],
    ['not a locale', 'a4'],
    [undefined, 'a4'],
  ])('%s gives %s', (locale, expected) => {
    expect(defaultPaperSize(locale)).toBe(expected)
  })
})
