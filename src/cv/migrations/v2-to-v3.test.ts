import { describe, expect, it } from 'vitest'
import { monthYear, PRESENT, readCV, type CV } from '~/cv'
import { legacyV2State } from '~/cv/migrations/legacy-fixtures'
import { v2ToV3 } from '~/cv/migrations/v2-to-v3'
import { deepFreeze, NOW, sectionOfType, withoutIds, testContext } from '~/cv/testing/test-helpers'

const context = testContext('de-DE')

function migrate(state: unknown): CV {
  return v2ToV3.migrate(deepFreeze(structuredClone(state)), context) as CV
}

describe('migration v2 → v3', () => {
  it('gives a valid CV of version 3', () => {
    const cv = migrate(legacyV2State)

    expect(cv.schemaVersion).toBe(3)
    expect(readCV(cv, context)).toEqual(cv)
    expect(cv).toMatchObject({
      name: 'My CV',
      createdAt: NOW,
      updatedAt: NOW,
      lastBackupAt: null,
      templateId: 'classic',
      paperSize: 'a4',
    })
  })

  it('moves personal info to the contact details, with the links in a list', () => {
    expect(withoutIds(migrate(legacyV2State).contactDetails)).toEqual({
      name: 'Jane Doe',
      professionalTitle: 'Senior Frontend Engineer',
      email: 'jane@example.com',
      phone: '+1 555 0100',
      location: 'Berlin',
      links: [
        { url: 'https://linkedin.com/in/janedoe', label: '' },
        { url: 'https://jane.dev', label: '' },
      ],
      photo: null,
      showPhoto: false,
    })
  })

  it('puts the content in sections, in the old order', () => {
    const cv = migrate(legacyV2State)

    expect(cv.sections.map((section) => [section.type, section.title, section.visible])).toEqual([
      ['summary', 'Summary', true],
      ['experience', 'Experience', true],
      ['education', 'Education', true],
      ['skills', 'Skills', true],
      ['certifications', 'Certifications', true],
      ['publications', 'Publications', true],
    ])
    expect(sectionOfType(cv, 'summary').content).toEqual({
      text: [{ text: 'Frontend engineer with 8 years of experience.' }],
    })
  })

  it('converts experience: dates parsed when possible, kept as text when not, empty entries and bullets dropped', () => {
    const content = sectionOfType(migrate(legacyV2State), 'experience').content

    expect(withoutIds(content)).toEqual({
      entries: [
        {
          role: 'Senior Engineer',
          company: 'Acme',
          location: '',
          startDate: monthYear(2022, 3),
          endDate: PRESENT,
          paragraph: [],
          bullets: [{ text: [{ text: 'Led the design system' }] }, { text: [{ text: 'Cut load time by 40%' }] }],
        },
        {
          role: 'Engineer',
          company: 'Initech',
          location: '',
          startDate: monthYear(2018, 7),
          endDate: { kind: 'text', text: 'Summer 2021' },
          paragraph: [],
          bullets: [],
        },
      ],
    })
  })

  it('converts education: the GPA to the grade and the honors to the paragraph', () => {
    const content = sectionOfType(migrate(legacyV2State), 'education').content

    expect(withoutIds(content)).toEqual({
      entries: [
        {
          degree: 'BSc',
          field: 'Computer Science',
          school: 'TU Berlin',
          location: '',
          startDate: monthYear(2014, 9),
          endDate: monthYear(2018, 6),
          grade: '1.7',
          paragraph: [{ text: 'Dean’s list' }],
          bullets: [],
        },
      ],
    })
  })

  it('converts skills to skill groups by the old category, unknown categories to Other', () => {
    const content = sectionOfType(migrate(legacyV2State), 'skills').content

    expect(withoutIds(content)).toEqual({
      entries: [
        { name: 'Technical skills', skills: [{ name: 'React' }, { name: 'TypeScript' }] },
        { name: 'Soft skills', skills: [{ name: 'Mentoring' }] },
        { name: 'Languages', skills: [{ name: 'German' }] },
        { name: 'Tools', skills: [{ name: 'Figma' }] },
        { name: 'Other', skills: [{ name: 'Chess' }] },
      ],
    })
  })

  it('converts certifications and publications', () => {
    const cv = migrate(legacyV2State)

    expect(withoutIds(sectionOfType(cv, 'certifications').content)).toEqual({
      entries: [
        {
          name: 'AWS Developer',
          issuer: 'Amazon',
          date: monthYear(2023, 11),
          credentialId: 'ABC-1',
          url: 'https://aws.example/c',
        },
      ],
    })
    expect(withoutIds(sectionOfType(cv, 'publications').content)).toEqual({
      entries: [
        { title: 'On Components', authors: 'J. Doe', venue: 'Front Journal', date: monthYear(2024), doi: '10.1/abc', url: '' },
      ],
    })
  })

  it('keeps the old entry ids', () => {
    const cv = migrate(legacyV2State)
    const experience = sectionOfType(cv, 'experience').content as { entries: { id: string }[] }

    expect(experience.entries.map((entry) => entry.id)).toEqual(['x1', 'x2'])
  })

  it('maps the old templates other than Classic to Modern', () => {
    expect(migrate({ ...legacyV2State, selectedTemplate: 'academic' }).templateId).toBe('modern')
    expect(migrate({ ...legacyV2State, selectedTemplate: undefined }).templateId).toBe('modern')
  })

  it('leaves out Certifications and Publications when they have no entries', () => {
    const cv = migrate({ ...legacyV2State, certifications: [], publications: [{ title: ' ' }] })

    expect(cv.sections.map((section) => section.type)).toEqual(['summary', 'experience', 'education', 'skills'])
  })

  it('reads partial and bad data with no failure', () => {
    const cv = migrate({ personal: 'x', experience: [5, null, { company: 'Solo' }], skills: [{ name: 3 }] })

    expect(cv.contactDetails.name).toBe('')
    expect(sectionOfType(cv, 'experience').content).toMatchObject({ entries: [{ company: 'Solo', bullets: [] }] })
    expect(sectionOfType(cv, 'skills').content).toMatchObject({ entries: [{ name: 'Other', skills: [{ name: '3' }] }] })
  })

  it('returns null when the old state is not an object', () => {
    expect(v2ToV3.migrate(null, context)).toBeNull()
    expect(v2ToV3.migrate('broken', context)).toBeNull()
  })
})
