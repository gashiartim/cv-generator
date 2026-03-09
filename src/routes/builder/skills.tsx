import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { useState } from 'react'

export const Route = createFileRoute('/builder/skills')({
  component: SkillsStep,
})

function SkillsStep() {
  const skills = useCVStore((s) => s.skills)
  const [input, setInput] = useState('')
  const [duplicateWarning, setDuplicateWarning] = useState(false)

  function handleAdd() {
    if (!input.trim()) return
    const added = cvActions.addSkill(input)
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

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Skills</h2>
        <p className="text-sm text-slate-500">
          Add relevant technical and professional skills. Press Enter or click Add.
        </p>
      </div>

      <div className="space-y-1">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setDuplicateWarning(false)
            }}
            onKeyDown={handleKeyDown}
            placeholder="e.g. TypeScript, React, Project Management..."
            className={[
              'flex-1 rounded-lg border px-3 py-2 text-sm outline-none transition-colors',
              duplicateWarning
                ? 'border-amber-300 focus:border-amber-400'
                : 'border-slate-200 focus:border-slate-400',
            ].join(' ')}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800"
          >
            Add
          </button>
        </div>
        {duplicateWarning ? (
          <p className="text-xs text-amber-600">Already in your skills list.</p>
        ) : null}
      </div>

      {skills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span
              key={`${skill}-${index}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm"
            >
              {skill}
              <button
                type="button"
                onClick={() => cvActions.removeSkill(skill)}
                className="text-slate-400 hover:text-red-500"
                aria-label={`Remove ${skill}`}
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400">No skills added yet. Add at least 3.</p>
      )}

      <p className="text-xs text-slate-400">{skills.length} skill{skills.length !== 1 ? 's' : ''} added</p>
    </div>
  )
}
