import type { IdFactory } from '~/cv/model/id'
import { isRecord, readId, readList, readString } from '~/cv/read/guards'
import { defineEntryListSection } from '~/cv/sections/section-definition'

/** Skills have no levels. */
export type Skill = {
  id: string
  name: string
}

/** The entries of the Skills section are skill groups. */
export type SkillGroup = {
  id: string
  name: string
  skills: Skill[]
}

/** True when the skill has no content: its name (its only field) is empty or spaces. */
export function isSkillEmpty(skill: Pick<Skill, 'name'>): boolean {
  return skill.name.trim() === ''
}

export function createSkill(newId: IdFactory, name = ''): Skill {
  return { id: newId(), name }
}

function readSkill(raw: unknown, newId: IdFactory): Skill | null {
  if (!isRecord(raw)) return null
  return { id: readId(raw.id, newId), name: readString(raw.name) }
}

export const skillsSection = defineEntryListSection({
  type: 'skills',
  defaultTitle: 'Skills',
  createEntry: (newId): SkillGroup => ({ id: newId(), name: '', skills: [] }),
  readEntry: (raw, newId): SkillGroup | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id, newId),
          name: readString(raw.name),
          skills: readList(raw.skills, (skill) => readSkill(skill, newId)),
        }
      : null,
})
