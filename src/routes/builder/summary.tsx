import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { validateSummary } from '~/utils/cv-validation'
import { useState } from 'react'

export const Route = createFileRoute('/builder/summary')({
  component: SummaryStep,
})

function SummaryStep() {
  const summary = useCVStore((s) => s.summary)
  const [touched, setTouched] = useState(false)
  const errors = validateSummary(summary)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Professional Summary</h2>
        <p className="text-sm text-slate-500">
          A short paragraph highlighting your strengths and career goals.
        </p>
      </div>

      <label className="block space-y-1">
        <span className="text-sm font-medium text-slate-700">Summary *</span>
        <textarea
          value={summary}
          onChange={(e) => cvActions.setSummary(e.target.value)}
          onBlur={() => setTouched(true)}
          rows={6}
          placeholder="Experienced software engineer with 5+ years building scalable web applications..."
          className={[
            'w-full resize-y rounded-lg border px-3 py-2 text-sm outline-none transition-colors',
            touched && errors.summary
              ? 'border-red-300 focus:border-red-500'
              : 'border-slate-200 focus:border-slate-400',
          ].join(' ')}
        />
        <div className="flex justify-between text-xs">
          {touched && errors.summary ? (
            <p className="text-red-500">{errors.summary}</p>
          ) : (
            <span />
          )}
          <span className="text-slate-400">{summary.length} chars</span>
        </div>
      </label>
    </div>
  )
}
