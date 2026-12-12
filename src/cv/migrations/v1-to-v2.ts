import { isRecord } from '~/cv/read/guards'
import type { Migration, MigrationContext } from '~/cv/migrations/migration'

/**
 * Old `localStorage` data, version 1 to version 2:
 * - skills change from strings to objects with a category;
 * - an experience end date "Present" changes to the isCurrent flag.
 * Version 2 also added personal.title; the next step reads it as optional.
 */
function migrateSkill(raw: unknown, newId: MigrationContext['newId']): unknown {
  return typeof raw === 'string' ? { id: newId(), name: raw, category: 'technical' } : raw
}

function migrateExperience(raw: unknown): unknown {
  return isRecord(raw) && raw.endDate === 'Present' ? { ...raw, endDate: '', isCurrent: true } : raw
}

export const v1ToV2: Migration = {
  from: 1,
  to: 2,
  migrate(data, { newId }) {
    if (!isRecord(data)) return data
    return {
      ...data,
      skills: Array.isArray(data.skills) ? data.skills.map((skill) => migrateSkill(skill, newId)) : data.skills,
      experience: Array.isArray(data.experience) ? data.experience.map(migrateExperience) : data.experience,
    }
  },
}
