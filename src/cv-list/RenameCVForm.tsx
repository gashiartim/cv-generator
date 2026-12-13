import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { BusyButton } from '~/ui/BusyButton'
import { inputClass, primaryButtonClass, secondaryButtonClass } from '~/ui/styles'

type RenameCVFormProps = {
  name: string
  onSave: (name: string) => Promise<boolean>
  /** Also called after a save. */
  onClose: () => void
}

/** Changes the CV name in place. Enter saves, Escape cancels. An empty name keeps the old name. */
export function RenameCVForm({ name, onSave, onClose }: RenameCVFormProps) {
  const inputId = useId()
  const [value, setValue] = useState(name)
  const [saving, setSaving] = useState(false)
  const selected = useRef(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    const done = await onSave(value)
    setSaving(false)
    if (done) onClose()
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    onClose()
  }

  return (
    <form onSubmit={(event) => void submit(event)} onKeyDown={onKeyDown} className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-xs font-medium text-slate-700 dark:text-slate-200">
        CV name
      </label>
      <input
        id={inputId}
        ref={(input) => {
          // Focus and select the name one time, when the form opens.
          if (!input || selected.current) return
          selected.current = true
          input.focus()
          input.select()
        }}
        className={inputClass}
        value={value}
        maxLength={120}
        onChange={(event) => setValue(event.target.value)}
      />
      <div className="flex gap-2">
        <BusyButton type="submit" busy={saving} className={primaryButtonClass}>
          Save
        </BusyButton>
        <button type="button" className={secondaryButtonClass} onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  )
}
