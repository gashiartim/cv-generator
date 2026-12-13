import { describe, expect, it } from 'vitest'
import {
  addEntry,
  CURRENT_SCHEMA_VERSION,
  migrateCV,
  migrations,
  toPlainText,
  type CV,
  type Migration,
  createId,
} from '~/cv'
import { legacyV1State, legacyV2State } from '~/cv/migrations/legacy-fixtures'
import { blankCV, NOW, sectionOfType, sequentialIds, testContext } from '~/cv/testing/test-helpers'

const context = testContext('en-US')

function migrated(raw: unknown): CV {
  const result = migrateCV(raw, context)
  if (!result.ok) throw new Error(`Migration failed: ${result.reason}`)
  return result.cv
}

describe('migration chain', () => {
  it('is an ordered list of single steps that ends at the current schema version', () => {
    migrations.forEach((step, index) => {
      expect(step.from).toBe(index + 1)
      expect(step.to).toBe(step.from + 1)
    })
    expect(migrations.at(-1)?.to).toBe(CURRENT_SCHEMA_VERSION)
  })
})

describe('migrateCV', () => {
  it('reads the old localStorage wrapper of version 1', () => {
    const result = migrateCV({ version: 1, state: legacyV1State }, context)

    expect(result).toMatchObject({ ok: true, fromVersion: 1 })
    const cv = migrated({ version: 1, state: legacyV1State })
    expect(cv.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(cv.contactDetails.name).toBe('Jane Doe')
    expect(sectionOfType(cv, 'experience').content).toMatchObject({
      entries: [{ company: 'Acme', endDate: { kind: 'present' }, startDate: { year: 2022, month: 3 } }],
    })
    expect(sectionOfType(cv, 'skills').content).toMatchObject({
      entries: [{ name: 'Technical skills', skills: [{ name: 'React' }, { name: 'TypeScript' }] }],
    })
  })

  it('gives the same result for the same input and id factory', () => {
    const run = () => migrateCV({ version: 2, state: legacyV2State }, { ...context, newId: sequentialIds() })

    expect(run()).toEqual(run())
  })

  it('reads the bare old state (no wrapper) as version 1', () => {
    expect(migrateCV(legacyV1State, context)).toMatchObject({ ok: true, fromVersion: 1 })
  })

  it('reads the old localStorage wrapper of version 2 with no content loss', () => {
    const cv = migrated({ version: 2, state: legacyV2State })
    const text = JSON.stringify(cv)

    const expectedTexts = [
      'Jane Doe',
      'Senior Frontend Engineer',
      'jane@example.com',
      '+1 555 0100',
      'Berlin',
      'https://linkedin.com/in/janedoe',
      'https://jane.dev',
      'Frontend engineer with 8 years of experience.',
      'Acme',
      'Senior Engineer',
      'Led the design system',
      'Cut load time by 40%',
      'Initech',
      'Summer 2021',
      'TU Berlin',
      'BSc',
      'Computer Science',
      '1.7',
      'Dean’s list',
      'React',
      'Mentoring',
      'TypeScript',
      'German',
      'Figma',
      'Chess',
      'AWS Developer',
      'Amazon',
      'ABC-1',
      'https://aws.example/c',
      'On Components',
      'Front Journal',
      'J. Doe',
      '10.1/abc',
    ]
    for (const expected of expectedTexts) expect(text).toContain(JSON.stringify(expected).slice(1, -1))
    expect(toPlainText((sectionOfType(cv, 'summary').content as { text: [] }).text)).toBe(legacyV2State.summary)
  })

  it('reads a stored CV or backup file of the current version', () => {
    const base = blankCV()
    const cv = addEntry(base, createId, sectionOfType(base, 'experience').id)
    const backup = JSON.parse(JSON.stringify(cv))

    expect(migrateCV(backup, context)).toEqual({ ok: true, cv, fromVersion: CURRENT_SCHEMA_VERSION })
  })

  it.each([null, undefined, 'text', 42, [], {}, { foo: 'bar' }])('fails as unreadable for %j', (raw) => {
    expect(migrateCV(raw, context)).toEqual({ ok: false, reason: 'unreadable' })
  })

  it.each([0, -1, 1.5, Number.NaN])('fails as unknown version for version %d', (version) => {
    expect(migrateCV({ schemaVersion: version }, context)).toEqual({ ok: false, reason: 'unknown-version' })
  })

  it('fails as newer version for data from a newer app', () => {
    expect(migrateCV({ schemaVersion: CURRENT_SCHEMA_VERSION + 1 }, context)).toEqual({
      ok: false,
      reason: 'newer-version',
    })
  })

  it('fails as unreadable when the state in the old wrapper is not an object', () => {
    expect(migrateCV({ version: 1, state: 'broken' }, context)).toEqual({ ok: false, reason: 'unreadable' })
    expect(migrateCV({ version: 2, state: null }, context)).toEqual({ ok: false, reason: 'unreadable' })
  })

  it('reads a stored CV with bad fields as a CV with default values', () => {
    const result = migrateCV({ schemaVersion: CURRENT_SCHEMA_VERSION, sections: 'x', name: 5 }, context)

    expect(result).toMatchObject({ ok: true, cv: { sections: [], name: '5' } })
  })

  it('runs the given steps in order', () => {
    const calls: string[] = []
    const step = (from: number): Migration => ({
      from,
      to: from + 1,
      migrate: (data) => {
        calls.push(`${from}→${from + 1}`)
        return data
      },
    })
    const steps = Array.from({ length: CURRENT_SCHEMA_VERSION - 1 }, (_, index) => step(index + 1))

    migrateCV({ schemaVersion: 1, name: 'x' }, context, steps)

    expect(calls).toEqual(steps.map((s) => `${s.from}→${s.to}`))
  })

  it('fails as unknown version when a step is missing, and never throws', () => {
    const throwing: Migration = {
      from: 1,
      to: 2,
      migrate: () => {
        throw new Error('boom')
      },
    }

    expect(migrateCV({ schemaVersion: 1 }, context, [])).toEqual({ ok: false, reason: 'unknown-version' })
    expect(migrateCV({ schemaVersion: 1 }, context, [throwing])).toEqual({ ok: false, reason: 'unreadable' })
  })
})
