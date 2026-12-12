import { useId } from 'react'
import { choiceCardClass, legendClass } from '~/editor/design/choice-styles'
import { descriptionClass } from '~/ui/styles'

export type Choice<Value extends string> = {
  value: Value
  label: string
  description?: string
}

type ChoiceGroupProps<Value extends string> = {
  legend: string
  /** Help text under the options. It is linked to the group for screen readers. */
  description?: string
  choices: readonly Choice<Value>[]
  value: Value
  onChange: (value: Value) => void
}

/** A group of radio options with a text label each (arrow keys move between them). */
export function ChoiceGroup<Value extends string>({ legend, description, choices, value, onChange }: ChoiceGroupProps<Value>) {
  const name = useId()
  const descriptionId = `${name}-description`
  return (
    <fieldset aria-describedby={description ? descriptionId : undefined}>
      <legend className={legendClass}>{legend}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
        {choices.map((choice) => (
          <label key={choice.value} className={`${choiceCardClass} min-h-11 justify-center px-3 py-2`}>
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={choice.value === value}
              onChange={() => onChange(choice.value)}
              className="sr-only"
            />
            <span className="text-sm font-medium text-slate-900 dark:text-white">{choice.label}</span>
            {choice.description ? <span className={descriptionClass}>{choice.description}</span> : null}
          </label>
        ))}
      </div>
      {description ? (
        <p id={descriptionId} className={`mt-2 ${descriptionClass}`}>
          {description}
        </p>
      ) : null}
    </fieldset>
  )
}
