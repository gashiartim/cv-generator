import { memo } from 'react'
import type { EntryOf } from '~/cv'
import { useEntryUpdate } from '~/editor/actions/entry-actions'
import { useSkillActions } from '~/editor/actions/skill-actions'
import { TextField } from '~/editor/fields/TextField'
import { defineSectionEditor, type SectionEditorProps } from '~/editor/sections/section-editor'
import { EntryList } from '~/editor/sections/shared/EntryList'
import { SkillList } from '~/editor/sections/skills/SkillList'

type SkillGroup = EntryOf<'skills'>

function groupTitle(group: SkillGroup, index: number): string {
  return group.name.trim() || `Skill group ${index + 1} (no name yet)`
}

function groupSubtitle(group: SkillGroup): string {
  const count = group.skills.filter((skill) => skill.name.trim() !== '').length
  if (count === 0) return 'No skills yet'
  return count === 1 ? '1 skill' : `${count} skills`
}

const SkillGroupFields = memo(function SkillGroupFields({ sectionId, group }: { sectionId: string; group: SkillGroup }) {
  const update = useEntryUpdate(sectionId, 'skills')
  const skills = useSkillActions(sectionId, group.id)
  return (
    <>
      <TextField
        label="Skill group name"
        value={group.name}
        onChange={(name) => update(group.id, { name })}
        placeholder="For example: Frontend"
        description="Optional. The PDF shows it before the skills of the group."
      />
      <SkillList skills={group.skills} actions={skills} />
    </>
  )
})

function SkillsEditor({ section }: SectionEditorProps<'skills'>) {
  return (
    <EntryList
      sectionId={section.id}
      entries={section.content.entries}
      addLabel="Add skill group"
      noun="skill group"
      emptyText="No skill groups yet. Add a group, for example Frontend, and list its skills."
      entryTitle={groupTitle}
      entrySubtitle={groupSubtitle}
      renderEntry={(group) => <SkillGroupFields sectionId={section.id} group={group} />}
    />
  )
}

export const skillsEditor = defineSectionEditor('skills', SkillsEditor)
