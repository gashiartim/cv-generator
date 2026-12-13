import { Plus } from 'lucide-react'
import { useEffect, useId, useState, type FormEvent } from 'react'
import type { SectionType } from '~/cv'
import { useAddSection } from '~/editor/actions/section-actions'
import { focusSection } from '~/editor/sections/add/focus-section'
import { sectionChoices, type SectionChoice } from '~/editor/sections/add/section-add-options'
import { titleOrDefault } from '~/editor/sections/section-title'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { useAnnounce } from '~/ui/announcer'
import { descriptionClass, inputClass, labelClass, secondaryButtonClass } from '~/ui/styles'

const sectionTypesOf = (sections: readonly { type: SectionType }[]) => sections.map((section) => section.type).join(' ')

/**
 * Adds a section at the end of the CV. The types come from the section
 * registry of `~/cv`. A new section opens with the focus in its first field.
 */
export function AddSectionPanel() {
  // A string, so the panel renders again only when the types change, not on each edit.
  const presentTypes = useCVSelector((cv) => sectionTypesOf(cv.sections))
  const choices = sectionChoices(presentTypes === '' ? [] : (presentTypes.split(' ') as SectionType[]))
  const addSection = useAddSection()
  const announce = useAnnounce()
  const [addedId, setAddedId] = useState<string | null>(null)
  const headingId = useId()

  // After the new section is in the page, move the focus into it.
  useEffect(() => {
    if (addedId && focusSection(addedId)) setAddedId(null)
  }, [addedId, presentTypes])

  function add(type: SectionType, title?: string) {
    const id = addSection(type, title)
    if (!id) return
    setAddedId(id)
    announce(`Section ${titleOrDefault(type, title ?? '')} added at the end`)
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-2xl border border-dashed border-slate-300 p-4 dark:border-slate-700"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold text-slate-900 dark:text-white">
          Add a section
        </h2>
        <p className={descriptionClass}>The new section goes at the end. You can move it after.</p>
      </div>
      {choices.quick.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {choices.quick.map((choice) => (
            <li key={choice.type}>
              <button
                type="button"
                className={secondaryButtonClass}
                aria-label={`Add ${choice.defaultTitle} section`}
                onClick={() => add(choice.type)}
              >
                <Plus aria-hidden className="size-4" />
                {choice.defaultTitle}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={descriptionClass}>Your CV has each type of section.</p>
      )}
      {choices.titled.map((choice) => (
        <TitledSectionForm key={choice.type} choice={choice} onAdd={(title) => add(choice.type, title)} />
      ))}
    </section>
  )
}

/** Adds a section that the user names, for example a custom section "Volunteering". */
function TitledSectionForm({ choice, onAdd }: { choice: SectionChoice; onAdd: (title: string) => void }) {
  const [title, setTitle] = useState('')
  const inputId = useId()
  const hintId = useId()
  const noun = choice.defaultTitle.toLowerCase()

  function submit(event: FormEvent) {
    event.preventDefault()
    onAdd(title)
    setTitle('')
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className={labelClass}>
        Title of a new {noun}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={inputId}
          className={`${inputClass} min-w-0 flex-1 basis-48`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="For example Volunteering, Awards or Courses"
          aria-describedby={hintId}
          autoComplete="off"
        />
        <button type="submit" className={secondaryButtonClass}>
          <Plus aria-hidden className="size-4" />
          Add {noun}
        </button>
      </div>
      <p id={hintId} className={descriptionClass}>
        With no title, the section is called "{choice.defaultTitle}". You can rename it later.
      </p>
    </form>
  )
}
