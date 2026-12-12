import { createCV, createId, renameCV, updateContactDetails, type CV, type IdFactory } from '~/cv'
import type { StoredCVContext } from '~/storage/stored-cv'

export const NOW = '2026-03-01T09:00:00.000Z'

/** A deterministic id factory: <prefix>-1, <prefix>-2, ... */
export function sequentialIds(prefix = 'id'): IdFactory {
  let next = 0
  return () => `${prefix}-${++next}`
}

export function testStoredContext(newId: IdFactory = createId): StoredCVContext {
  return { now: () => NOW, newId, locale: 'en-GB' }
}

/** A current CV with a name, a contact name and a fixed updatedAt. */
export function exampleCV({ name = 'Frontend – Acme', updatedAt = NOW } = {}): CV {
  const cv = createCV({ now: NOW, locale: 'en-GB', newId: createId })
  return { ...updateContactDetails(renameCV(cv, name), { name: 'Jane Doe' }), updatedAt }
}

/** The old `localStorage` data of version 2 (`{ version, state }` wrapper). */
export const legacyV2Wrapper = {
  version: 2,
  state: {
    personal: {
      name: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+1 555 0100',
      location: 'Berlin',
      linkedin: 'https://linkedin.com/in/janedoe',
      website: '',
      title: 'Senior Frontend Engineer',
    },
    summary: 'Frontend engineer with 8 years of experience.',
    experience: [
      {
        id: 'x1',
        company: 'Acme',
        role: 'Engineer',
        startDate: 'Mar 2022',
        endDate: '',
        isCurrent: true,
        bullets: ['Built the design system'],
      },
    ],
    education: [],
    skills: [{ id: 's1', name: 'React', category: 'technical' }],
    certifications: [],
    publications: [],
    selectedTemplate: 'classic',
  },
}
