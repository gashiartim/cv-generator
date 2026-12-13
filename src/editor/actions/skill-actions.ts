import { useMemo } from 'react'
import { addSkill, insertSkill, moveSkill, removeSkill, renameSkill, type CV, type EntryOf } from '~/cv'
import { removeItem, type Removal } from '~/editor/removal/remove-item'
import { useEditCV } from '~/editor/state/editor-store-context'

type Skill = EntryOf<'skills'>['skills'][number]

function skillsIn(cv: CV, sectionId: string, groupId: string): readonly Skill[] {
  const section = cv.sections.find((item) => item.id === sectionId)
  if (section?.type !== 'skills') return []
  return section.content.entries.find((group) => group.id === groupId)?.skills ?? []
}

export type SkillActions = {
  /** Adds one skill for each name, in order, from this index. One change, so one save. Returns the new ids. */
  add(names: readonly string[], atIndex: number): string[]
  rename(skillId: string, name: string): void
  remove(skillId: string): Removal | null
  move(skillId: string, toIndex: number): void
}

/** The editor actions on the skills of one skill group. A delete returns what it removed (see `Removal`). */
export function useSkillActions(sectionId: string, groupId: string): SkillActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      add: (names, atIndex) =>
        edit((cv, newId) =>
          names.reduce((next, name, offset) => {
            const id = newId()
            const added = addSkill(next, () => id, sectionId, groupId, name)
            return moveSkill(added, sectionId, groupId, id, atIndex + offset)
          }, cv),
        ).createdIds,
      rename: (skillId, name) => void edit((cv) => renameSkill(cv, sectionId, groupId, skillId, name)),
      remove: (skillId) =>
        removeItem(edit, skillId, {
          noun: 'Skill',
          listOf: (cv) => skillsIn(cv, sectionId, groupId),
          remove: (cv) => removeSkill(cv, sectionId, groupId, skillId),
          restore: (skill, index) => (cv) => insertSkill(cv, sectionId, groupId, skill, index),
        }),
      move: (skillId, toIndex) => void edit((cv) => moveSkill(cv, sectionId, groupId, skillId, toIndex)),
    }),
    [edit, sectionId, groupId],
  )
}
