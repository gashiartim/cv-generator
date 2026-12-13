import { describe, expect, it } from 'vitest'
import { legacyV1State } from '~/cv/migrations/legacy-fixtures'
import { v1ToV2 } from '~/cv/migrations/v1-to-v2'
import { deepFreeze, NOW, testContext } from '~/cv/testing/test-helpers'

const context = testContext()

describe('migration v1 → v2', () => {
  it('converts string skills to technical skill objects', () => {
    const result = v1ToV2.migrate(deepFreeze(structuredClone(legacyV1State)), context) as {
      skills: { id: string; name: string; category: string }[]
    }

    expect(result.skills.map(({ name, category }) => ({ name, category }))).toEqual([
      { name: 'React', category: 'technical' },
      { name: 'TypeScript', category: 'technical' },
    ])
    expect(result.skills.every((skill) => typeof skill.id === 'string')).toBe(true)
  })

  it('converts the end date "Present" to the isCurrent flag', () => {
    const result = v1ToV2.migrate(deepFreeze(structuredClone(legacyV1State)), context) as {
      experience: Record<string, unknown>[]
    }

    expect(result.experience[0]).toMatchObject({ company: 'Acme', endDate: '', isCurrent: true })
  })

  it('keeps all other data', () => {
    const result = v1ToV2.migrate(deepFreeze(structuredClone(legacyV1State)), context) as Record<string, unknown>

    expect(result.personal).toEqual(legacyV1State.personal)
    expect(result.summary).toBe(legacyV1State.summary)
    expect(result.selectedTemplate).toBe('minimal')
  })

  it('does not throw for bad data', () => {
    expect(v1ToV2.migrate(null, context)).toBeNull()
    expect(v1ToV2.migrate({ skills: 'x', experience: 5 }, context)).toEqual({ skills: 'x', experience: 5 })
  })
})
