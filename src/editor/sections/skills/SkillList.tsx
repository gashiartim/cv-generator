import { useId, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import type { EntryOf } from '~/cv'
import type { SkillActions } from '~/editor/actions/skill-actions'
import { DeleteButton, DragHandle, MoveButtons, reorderItemClass } from '~/editor/reorder/ItemControls'
import { useReorderableList } from '~/editor/reorder/use-reorderable-list'
import { inputTarget, textAfterPaste } from '~/editor/sections/skills/input-text'
import { NewSkillField } from '~/editor/sections/skills/NewSkillField'
import { hasSkillSeparator, splitSkillNames } from '~/editor/sections/skills/skill-names'
import { useAnnounce } from '~/ui/announcer'
import { descriptionClass, inputClass, labelClass } from '~/ui/styles'

type Skill = EntryOf<'skills'>['skills'][number]

type SkillListProps = {
  skills: Skill[]
  actions: SkillActions
}

const addedMessage = (names: readonly string[]) =>
  names.length === 1 ? `Skill added: ${names[0]}` : `${names.length} skills added`

/**
 * The skills of one skill group. New skills come from the "New skill" field
 * (see `NewSkillField`). In a skill, Enter or a comma goes to the "New skill"
 * field, a pasted list adds the other names after it, and Backspace in the
 * empty skill deletes it and goes to the previous skill. Reorder by drag or
 * with move up / move down.
 */
export function SkillList({ skills, actions }: SkillListProps) {
  const announce = useAnnounce()
  const listId = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const newSkillRef = useRef<HTMLInputElement>(null)
  const list = useReorderableList({
    items: skills,
    noun: 'Skill',
    onRemove: actions.remove,
    onMove: actions.move,
    focusAfterRemove: 'neighbour',
    isEmpty: (skill) => skill.name.trim() === '',
  })

  function addNames(names: readonly string[], atIndex: number) {
    if (names.length === 0) return
    actions.add(names, atIndex)
    announce(addedMessage(names))
  }

  function focusLastSkill() {
    const inputs = listRef.current?.querySelectorAll<HTMLInputElement>('input')
    const last = inputs?.[inputs.length - 1]
    if (last) inputTarget(last).focus('end')
  }

  /** Keeps the first name in the skill and adds the others after it. */
  function splitInto(skill: Skill, index: number, text: string) {
    const [first = '', ...rest] = splitSkillNames(text)
    actions.rename(skill.id, first)
    if (rest.length > 0) addNames(rest, index + 1)
    else newSkillRef.current?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>, skill: Skill) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      newSkillRef.current?.focus()
    } else if (event.key === 'Backspace' && event.currentTarget.value === '') {
      event.preventDefault()
      list.remove(skill.id, { focus: 'previous' })
    }
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>, skill: Skill, index: number) {
    const pasted = event.clipboardData.getData('text')
    if (!hasSkillSeparator(pasted)) return
    event.preventDefault()
    splitInto(skill, index, textAfterPaste(event.currentTarget, pasted))
  }

  function onChange(value: string, skill: Skill, index: number) {
    // A comma from a keyboard that sends no key name (some phones).
    if (hasSkillSeparator(value)) splitInto(skill, index, value)
    else actions.rename(skill.id, value)
  }

  return (
    <div className="flex flex-col gap-2">
      <p id={listId} className={labelClass}>
        Skills
      </p>
      {skills.length === 0 ? (
        <p className={descriptionClass}>No skills in this group yet.</p>
      ) : (
        <ul ref={listRef} aria-labelledby={listId} className="flex flex-col gap-1.5">
          {skills.map((skill, index) => {
            const inputId = `${listId}-${skill.id}`
            const focusRef = list.focusRef(skill.id)
            const name = skill.name.trim()
            const itemLabel = name ? `skill ${index + 1} (${name})` : `skill ${index + 1}`
            return (
              <li
                key={skill.id}
                {...list.itemProps(skill.id, index)}
                className={`flex items-center gap-1 rounded-lg ${reorderItemClass}`}
              >
                <DragHandle {...list.handleProps(skill.id)} />
                <label htmlFor={inputId} className="sr-only">
                  Skill {index + 1} of {skills.length}
                </label>
                <input
                  ref={(input) => focusRef(input && inputTarget(input))}
                  id={inputId}
                  type="text"
                  value={skill.name}
                  onChange={(event) => onChange(event.target.value, skill, index)}
                  onKeyDown={(event) => onKeyDown(event, skill)}
                  onPaste={(event) => onPaste(event, skill, index)}
                  placeholder="Skill name"
                  autoComplete="off"
                  className={`${inputClass} min-w-0 flex-1`}
                />
                <MoveButtons itemLabel={itemLabel} {...list.moveProps(skill.id, index)} />
                <DeleteButton itemLabel={itemLabel} onDelete={() => list.remove(skill.id)} />
              </li>
            )
          })}
        </ul>
      )}
      <NewSkillField
        inputRef={newSkillRef}
        addButtonRef={list.addButtonRef}
        onAdd={(names) => addNames(names, skills.length)}
        onBackspaceWhenEmpty={focusLastSkill}
      />
    </div>
  )
}
