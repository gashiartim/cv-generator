import { useId } from 'react'
import { LANGUAGE_LEVEL_CEFR, LANGUAGE_LEVEL_LABELS, LANGUAGE_LEVELS, type LanguageLevel } from '~/cv'
import { inputClass, labelClass } from '~/ui/styles'

type LanguageLevelFieldProps = {
  value: LanguageLevel
  onChange: (level: LanguageLevel) => void
}

const isLanguageLevel = (value: string): value is LanguageLevel => (LANGUAGE_LEVELS as readonly string[]).includes(value)

/** The language level, from the fixed list. Each option shows its CEFR code too. */
export function LanguageLevelField({ value, onChange }: LanguageLevelFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelClass}>
        Level
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => isLanguageLevel(event.target.value) && onChange(event.target.value)}
        className={inputClass}
      >
        {LANGUAGE_LEVELS.map((level) => (
          <option key={level} value={level}>
            {LANGUAGE_LEVEL_LABELS[level]} ({LANGUAGE_LEVEL_CEFR[level]})
          </option>
        ))}
      </select>
    </div>
  )
}
