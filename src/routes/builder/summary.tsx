import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { validateSummary } from '~/utils/cv-validation'
import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

export const Route = createFileRoute('/builder/summary')({
  component: SummaryStep,
})

const TARGET_MIN = 40
const TARGET_IDEAL_MIN = 200
const TARGET_IDEAL_MAX = 400

const TIPS = [
  'Start with your years of experience and area of expertise.',
  "Highlight 2–3 standout achievements or strengths.",
  "Mention the type of roles or industries you're targeting.",
  'Keep it concise — 3 to 5 sentences is ideal.',
  'Avoid first-person pronouns ("I", "my") — start with a strong noun or verb.',
]

function SummaryStep() {
  const summary = useCVStore((s) => s.summary)
  const [touched, setTouched] = useState(false)
  const [tipsOpen, setTipsOpen] = useState(false)
  const errors = validateSummary(summary)
  const len = summary.length

  function getLengthColor() {
    if (len < TARGET_MIN) return 'text-red-500'
    if (len < TARGET_IDEAL_MIN) return 'text-amber-500'
    if (len <= TARGET_IDEAL_MAX) return 'text-emerald-600 dark:text-emerald-400'
    return 'text-amber-500'
  }

  function getLengthLabel() {
    if (len < TARGET_MIN) return 'Too short'
    if (len < TARGET_IDEAL_MIN) return 'Getting there'
    if (len <= TARGET_IDEAL_MAX) return 'Great length'
    return 'Consider trimming'
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Professional Summary</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          A short paragraph highlighting your strengths and career goals.
        </p>
      </div>

      {/* Tips expander */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30">
        <button
          type="button"
          onClick={() => setTipsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-300"
        >
          <span>Writing tips</span>
          {tipsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
        {tipsOpen && (
          <ul className="space-y-1 border-t border-amber-200 px-4 pb-3 pt-2 dark:border-amber-900/50">
            {TIPS.map((tip, i) => (
              <li key={i} className="flex gap-2 text-xs text-amber-700 dark:text-amber-400">
                <span className="mt-0.5 shrink-0 font-bold">·</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <label className="block space-y-1">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Summary *</span>
        <textarea
          value={summary}
          onChange={(e) => cvActions.setSummary(e.target.value)}
          onBlur={() => setTouched(true)}
          rows={6}
          placeholder="Experienced software engineer with 5+ years building scalable web applications..."
          className={[
            'w-full resize-y rounded-lg border px-3 py-2 text-sm outline-none transition-colors',
            'bg-white text-slate-900 placeholder-slate-400',
            'dark:bg-slate-800 dark:text-white dark:placeholder-slate-500',
            touched && errors.summary
              ? 'border-red-300 focus:border-red-500 dark:border-red-500'
              : 'border-slate-200 focus:border-slate-400 dark:border-slate-600 dark:focus:border-slate-400',
          ].join(' ')}
        />
        <div className="flex items-center justify-between text-xs">
          {touched && errors.summary ? (
            <p className="text-red-500">{errors.summary}</p>
          ) : (
            <span />
          )}
          <span className={`font-medium ${getLengthColor()}`}>
            {len} chars — {getLengthLabel()}
          </span>
        </div>
      </label>
    </div>
  )
}
