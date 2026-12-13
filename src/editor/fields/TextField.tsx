import { useId, type HTMLAttributes, type Ref } from 'react'
import { descriptionClass, inputClass, labelClass } from '~/ui/styles'

type TextFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'tel' | 'url'
  autoComplete?: string
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode']
  placeholder?: string
  /** The element id of the input, so that a link can move the focus to it. Default: a generated id. */
  id?: string
  /** Help text under the field. It is linked to the field for screen readers. */
  description?: string
  ref?: Ref<HTMLInputElement>
}

/** One labelled text input. No field is required. */
export function TextField({ label, value, onChange, type = 'text', description, ref, id: givenId, ...inputProps }: TextFieldProps) {
  const generatedId = useId()
  const id = givenId ?? generatedId
  const descriptionId = `${id}-description`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={description ? descriptionId : undefined}
        className={inputClass}
        spellCheck={type === 'text'}
        {...inputProps}
      />
      {description ? (
        <p id={descriptionId} className={descriptionClass}>
          {description}
        </p>
      ) : null}
    </div>
  )
}
