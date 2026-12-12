import { useEffect, useId, useState } from 'react'
import type { CVDate } from '~/cv'
import {
  dateFromDraft,
  draftFromDate,
  MONTH_NAMES,
  sameDate,
  type MonthYearDraft,
} from '~/editor/fields/month-year-draft'
import { descriptionClass, inputClass, labelClass, secondaryButtonClass } from '~/ui/styles'

type MonthYearFieldProps = {
  /** The name of the date, for example "Start date". */
  label: string
  value: CVDate | null
  onChange: (date: CVDate | null) => void
  disabled?: boolean
}

/** Keeps the draft when it still agrees with the value; else takes the value (a change from outside). */
function followValue(draft: MonthYearDraft, value: CVDate | null): MonthYearDraft {
  const result = dateFromDraft(draft)
  if (result.kind === 'date') return sameDate(result.date, value) ? draft : draftFromDate(value)
  return value === null || value.kind === 'text' ? draft : draftFromDate(value)
}

/**
 * A date as a month (optional) and a year. Nothing is required. A year that
 * is not complete gives no date, and a short message after the user leaves
 * the year. An old date that was kept as text stays until the user selects a
 * new date or clears it.
 */
export function MonthYearField({ label, value, onChange, disabled = false }: MonthYearFieldProps) {
  const id = useId()
  const [draft, setDraft] = useState(() => draftFromDate(value))
  const [yearLeft, setYearLeft] = useState(false)

  useEffect(() => {
    setDraft((current) => followValue(current, value))
  }, [value])

  function update(next: MonthYearDraft) {
    setDraft(next)
    const result = dateFromDraft(next)
    if (result.kind === 'date') {
      if (!sameDate(result.date, value)) onChange(result.date)
    } else if (value?.kind === 'date') {
      onChange(null)
    }
  }

  const incomplete = dateFromDraft(draft).kind === 'incomplete' && draft.year.trim() !== ''
  const showYearError = incomplete && yearLeft && !disabled
  const errorId = `${id}-year-error`
  const textId = `${id}-text`

  return (
    <fieldset className="flex min-w-0 flex-col gap-1.5" disabled={disabled}>
      <legend className={`${labelClass} mb-1.5`}>{label}</legend>
      <div className="flex gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor={`${id}-month`} className={descriptionClass}>
            Month (optional)
          </label>
          <select
            id={`${id}-month`}
            value={draft.month}
            onChange={(event) => update({ ...draft, month: event.target.value })}
            className={inputClass}
          >
            <option value="">No month</option>
            {MONTH_NAMES.map((name, index) => (
              <option key={name} value={String(index + 1)}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex w-24 shrink-0 flex-col gap-1">
          <label htmlFor={`${id}-year`} className={descriptionClass}>
            Year
          </label>
          <input
            id={`${id}-year`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder="YYYY"
            value={draft.year}
            onChange={(event) => update({ ...draft, year: event.target.value.replace(/\D/g, '') })}
            onBlur={() => setYearLeft(true)}
            onFocus={() => setYearLeft(false)}
            aria-invalid={showYearError || undefined}
            aria-describedby={[showYearError ? errorId : '', value?.kind === 'text' ? textId : ''].join(' ').trim() || undefined}
            className={inputClass}
          />
        </div>
      </div>
      {showYearError ? (
        <p id={errorId} role="alert" className="text-xs text-red-700 dark:text-red-300">
          Enter the year with four digits, for example 2021.
        </p>
      ) : null}
      {value?.kind === 'text' ? (
        <div className="flex flex-wrap items-center gap-2">
          <p id={textId} className={descriptionClass}>
            Saved as text: “{value.text}”. Select a month and a year to replace it.
          </p>
          <button type="button" className={secondaryButtonClass} onClick={() => onChange(null)}>
            Clear {label.toLowerCase()}
          </button>
        </div>
      ) : null}
    </fieldset>
  )
}
