import type { CV } from '~/cv/model/cv'
import type { IdFactory } from '~/cv/model/id'
import { append, insertAt, moveById, removeById, replaceById } from '~/cv/operations/list'
import { patch } from '~/cv/operations/patch'
import { updateSectionContent } from '~/cv/operations/section-access'
import { createSkill, type Skill } from '~/cv/sections/skills'

/**
 * Skill groups are the entries of the Skills section: use the entry operations
 * to add, rename, remove, reorder and duplicate them. These functions change
 * the skills in one skill group.
 */
function mapSkills(cv: CV, sectionId: string, groupId: string, update: (skills: Skill[]) => Skill[]): CV {
  return updateSectionContent(cv, sectionId, 'skills', (content) => {
    const entries = replaceById(content.entries, groupId, (group) => patch(group, { skills: update(group.skills) }))
    return patch(content, { entries })
  })
}

export function addSkill(cv: CV, newId: IdFactory, sectionId: string, groupId: string, name = ''): CV {
  return mapSkills(cv, sectionId, groupId, (skills) => append(skills, createSkill(newId, name)))
}

export function renameSkill(cv: CV, sectionId: string, groupId: string, skillId: string, name: string): CV {
  return mapSkills(cv, sectionId, groupId, (skills) => replaceById(skills, skillId, (skill) => patch(skill, { name })))
}

export function removeSkill(cv: CV, sectionId: string, groupId: string, skillId: string): CV {
  return mapSkills(cv, sectionId, groupId, (skills) => removeById(skills, skillId))
}

export function moveSkill(cv: CV, sectionId: string, groupId: string, skillId: string, toIndex: number): CV {
  return mapSkills(cv, sectionId, groupId, (skills) => moveById(skills, skillId, toIndex))
}

/** Puts a skill back at index in its group, for example to undo a delete. */
export function insertSkill(cv: CV, sectionId: string, groupId: string, skill: Skill, index: number): CV {
  return mapSkills(cv, sectionId, groupId, (skills) => insertAt(skills, skill, index))
}
