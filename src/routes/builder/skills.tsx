import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { useState } from 'react'
import type { SkillCategory } from '~/store/cv.types'

export const Route = createFileRoute('/builder/skills')({
  component: SkillsStep,
})

const CATEGORIES: Array<{ value: SkillCategory; label: string }> = [
  { value: 'technical', label: 'Technical' },
  { value: 'tools', label: 'Tools' },
  { value: 'soft', label: 'Soft Skills' },
  { value: 'languages', label: 'Languages' },
  { value: 'other', label: 'Other' },
]

const CATEGORY_COLORS: Record<SkillCategory, string> = {
  technical: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700',
  tools: 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-900/40 dark:text-violet-200 dark:border-violet-700',
  soft: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700',
  languages: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
  other: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600',
}

function SkillsStep() {
  const skills = useCVStore((s) => s.skills)
  const [input, setInput] = useState('')
  const [category, setCategory] = useState<SkillCategory>('technical')
  const [duplicateWarning, setDuplicateWarning] = useState(false)

  function handleAdd() {
    if (!input.trim()) return
    const added = cvActions.addSkill(input, category)
    if (added) {
      setInput('')
      setDuplicateWarning(false)
    } else {
      setDuplicateWarning(true)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAdd()
    }
  }

  const grouped = CATEGORIES.map((cat) => ({
    ...cat,
    skills: skills.filter((s) => s.category === cat.value),
  })).filter((g) => g.skills.length > 0)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Skills</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Add relevant skills and categorize them. Press Enter or click Add.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:border-slate-400"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setDuplicateWarning(false)
            }}
            onKeyDown={handleKeyDown}
            placeholder="e.g. TypeScript, React, Figma..."
            className={[
              'flex-1 rounded-lg border px-3 py-2 text-sm outline-none transition-colors',
              'bg-white text-slate-900 placeholder-slate-400',
              'dark:bg-slate-800 dark:text-white dark:placeholder-slate-500',
              duplicateWarning
                ? 'border-amber-300 focus:border-amber-400 dark:border-amber-600'
                : 'border-slate-200 focus:border-slate-400 dark:border-slate-600 dark:focus:border-slate-400',
            ].join(' ')}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Add
          </button>
        </div>
        {duplicateWarning ? (
          <p className="text-xs text-amber-600 dark:text-amber-400">Already in your skills list.</p>
        ) : null}
      </div>

      {skills.length > 0 ? (
        <div className="space-y-3">
          {grouped.map((group) => (
            <div key={group.value}>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className={[
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm',
                      CATEGORY_COLORS[skill.category],
                    ].join(' ')}
                  >
                    {skill.name}
                    <button
                      type="button"
                      onClick={() => cvActions.removeSkill(skill.id)}
                      className="opacity-60 hover:opacity-100"
                      aria-label={`Remove ${skill.name}`}
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400 dark:text-slate-500">No skills added yet. Add at least 3.</p>
      )}

      <p className="text-xs text-slate-400 dark:text-slate-500">
        {skills.length} skill{skills.length !== 1 ? 's' : ''} added
        {skills.length > 0 && skills.length < 3 ? ' — add at least 3' : ''}
      </p>
    </div>
  )
}
