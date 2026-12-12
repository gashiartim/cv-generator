import { useId } from 'react'
import { descriptionClass, focusRing, labelClass } from '~/ui/styles'

type CefrDisplayFieldProps = {
  checked: boolean
  onChange: (showCefr: boolean) => void
}

/** The section option that shows the CEFR code (for example C1) in place of the level name. */
export function CefrDisplayField({ checked, onChange }: CefrDisplayFieldProps) {
  const id = useId()
  return (
    <div className="flex items-start gap-2">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-describedby={`${id}-description`}
        className={`mt-0.5 size-5 shrink-0 rounded border-slate-400 accent-blue-600 ${focusRing}`}
      />
      <div className="flex flex-col gap-0.5">
        <label htmlFor={id} className={labelClass}>
          Show CEFR codes in place of level names
        </label>
        <p id={`${id}-description`} className={descriptionClass}>
          For example “German (C1)” in place of “German (Fluent)”. Many European employers use these codes.
        </p>
      </div>
    </div>
  )
}
