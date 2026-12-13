import { Plus } from 'lucide-react'
import { useId, useState, type ClipboardEvent, type KeyboardEvent, type RefObject } from 'react'
import { textAfterPaste } from '~/editor/sections/skills/input-text'
import { hasSkillSeparator, lastSeparatorIndex, splitSkillNames } from '~/editor/sections/skills/skill-names'
import { descriptionClass, inputClass, secondaryButtonClass } from '~/ui/styles'

type NewSkillFieldProps = {
  inputRef: RefObject<HTMLInputElement | null>
  /** The add button. The focus goes to it when the last skill is deleted. */
  addButtonRef: RefObject<HTMLButtonElement | null>
  /** Adds the skills at the end of the group. */
  onAdd: (names: string[]) => void
  onBackspaceWhenEmpty: () => void
}

/**
 * The field that adds skills fast: Enter or a comma adds the skill and the
 * focus stays here for the next one; a pasted list adds each skill.
 */
export function NewSkillField({ inputRef, addButtonRef, onAdd, onBackspaceWhenEmpty }: NewSkillFieldProps) {
  const id = useId()
  const descriptionId = `${id}-description`
  const [draft, setDraft] = useState('')

  function commit(text: string) {
    onAdd(splitSkillNames(text))
    setDraft('')
  }

  function onChange(value: string) {
    // A comma from a keyboard that sends no key name (some phones) also ends the skill.
    // The text after the last comma stays in the field.
    const end = lastSeparatorIndex(value)
    if (end < 0) return setDraft(value)
    onAdd(splitSkillNames(value.slice(0, end)))
    setDraft(value.slice(end + 1).trimStart())
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      commit(draft)
    } else if (event.key === 'Backspace' && draft === '') {
      event.preventDefault()
      onBackspaceWhenEmpty()
    }
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text')
    if (!hasSkillSeparator(pasted)) return
    event.preventDefault()
    commit(textAfterPaste(event.currentTarget, pasted))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="sr-only">
        New skill
      </label>
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={draft}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          placeholder="Type a skill and press Enter"
          autoComplete="off"
          enterKeyHint="enter"
          aria-describedby={descriptionId}
          className={`${inputClass} min-w-0 flex-1`}
        />
        <button
          ref={addButtonRef}
          type="button"
          className={`${secondaryButtonClass} shrink-0`}
          onClick={() => (draft.trim() === '' ? inputRef.current?.focus() : commit(draft))}
        >
          <Plus aria-hidden className="size-4" />
          Add skill
        </button>
      </div>
      <p id={descriptionId} className={descriptionClass}>
        Press Enter or type a comma to add the next skill. Paste a list separated by commas to add all of them.
      </p>
    </div>
  )
}
