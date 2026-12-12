import { useId } from 'react'
import { PRESENT, type CVDate, type EndDate } from '~/cv'
import { MonthYearField } from '~/editor/fields/MonthYearField'
import { focusRing, labelClass } from '~/ui/styles'

type DateRangeFieldProps = {
  startDate: CVDate | null
  endDate: EndDate | null
  onStartDateChange: (date: CVDate | null) => void
  onEndDateChange: (date: EndDate | null) => void
  /** The text of the "present" option, for example "I work here now". */
  presentLabel: string
  /** The name of the first date. Default: "Start date". */
  startLabel?: string
  /** The name of the second date. Default: "End date". */
  endLabel?: string
}

/** A start date and an end date. The end date can be "present". */
export function DateRangeField({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  presentLabel,
  startLabel = 'Start date',
  endLabel = 'End date',
}: DateRangeFieldProps) {
  const presentId = useId()
  const isPresent = endDate?.kind === 'present'
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <MonthYearField label={startLabel} value={startDate} onChange={onStartDateChange} />
        <MonthYearField
          label={endLabel}
          value={endDate === null || endDate.kind === 'present' ? null : endDate}
          onChange={onEndDateChange}
          disabled={isPresent}
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          id={presentId}
          type="checkbox"
          checked={isPresent}
          onChange={(event) => onEndDateChange(event.target.checked ? PRESENT : null)}
          className={`size-5 rounded border-slate-400 accent-blue-600 ${focusRing}`}
        />
        <label htmlFor={presentId} className={labelClass}>
          {presentLabel}
        </label>
      </div>
    </div>
  )
}
