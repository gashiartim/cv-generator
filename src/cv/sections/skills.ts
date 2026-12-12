import { createId } from '~/cv/model/id'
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

export function createSkill(name = ''): Skill {
  return { id: createId(), name }
}

function readSkill(raw: unknown): Skill | null {
  if (typeof raw === 'string') return createSkill(raw)
  if (!isRecord(raw)) return null
  return { id: readId(raw.id), name: readString(raw.name) }
}

export const skillsSection = defineEntryListSection({
  type: 'skills',
  defaultTitle: 'Skills',
  createEntry: (): SkillGroup => ({ id: createId(), name: '', skills: [] }),
  readEntry: (raw): SkillGroup | null =>
    isRecord(raw)
      ? { id: readId(raw.id), name: readString(raw.name), skills: readList(raw.skills, readSkill) }
      : null,
})
