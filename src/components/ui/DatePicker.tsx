const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: currentYear - 1969 }, (_, i) => currentYear - i)

type DatePickerProps = {
  value: string // "MMM YYYY" or ""
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

function parseDate(value: string): { month: string; year: string } {
  if (!value) return { month: '', year: '' }
  const parts = value.trim().split(' ')
  return { month: parts[0] ?? '', year: parts[1] ?? '' }
}

export function DatePicker({ value, onChange, disabled, className }: DatePickerProps) {
  const { month, year } = parseDate(value)

  function handleMonth(m: string) {
    const y = year || String(currentYear)
    onChange(m && y ? `${m} ${y}` : '')
  }

  function handleYear(y: string) {
    const m = month || 'Jan'
    onChange(m && y ? `${m} ${y}` : '')
  }

  const selectCls = [
    'rounded-lg border px-2 py-2 text-sm outline-none transition-colors',
    'bg-white text-slate-900 border-slate-200 focus:border-slate-400',
    'dark:bg-slate-800 dark:text-white dark:border-slate-600 dark:focus:border-slate-400',
    'disabled:bg-slate-50 disabled:text-slate-400 dark:disabled:bg-slate-900 dark:disabled:text-slate-600',
    className,
  ].filter(Boolean).join(' ')

  return (
    <div className="flex gap-1.5">
      <select
        value={month}
        onChange={(e) => handleMonth(e.target.value)}
        disabled={disabled}
        className={`${selectCls} flex-1`}
        aria-label="Month"
      >
        <option value="">Month</option>
        {MONTHS.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
      <select
        value={year}
        onChange={(e) => handleYear(e.target.value)}
        disabled={disabled}
        className={`${selectCls} w-24`}
        aria-label="Year"
      >
        <option value="">Year</option>
        {YEARS.map((y) => (
          <option key={y} value={String(y)}>{y}</option>
        ))}
      </select>
    </div>
  )
}
