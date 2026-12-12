import type { EntryOf } from '~/cv'
import { filledEntries, hasText } from '~/render/sections/content-checks'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'

type SkillGroup = EntryOf<'skills'>

function skillNames(group: SkillGroup): string[] {
  return group.skills.map((skill) => skill.name.trim()).filter((name) => name !== '')
}

const isFilled = (group: SkillGroup) => skillNames(group).length > 0

function SkillsBody({ content, parts: { InlineList } }: SectionBodyProps<'skills', 'InlineList'>) {
  return filledEntries(content.entries, isFilled).map((group) => (
    <InlineList key={group.id} label={hasText(group.name) ? group.name.trim() : undefined} items={skillNames(group)} />
  ))
}

export const skillsRenderer: SectionRenderer<'skills'> = {
  hasContent: (content) => content.entries.some(isFilled),
  Body: SkillsBody,
}
