import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { validatePersonal } from '~/utils/cv-validation'
import { useState } from 'react'
import type { CVPersonal } from '~/store/cv.types'

export const Route = createFileRoute('/builder/personal')({
  component: PersonalStep,
})

const fields: Array<{
  key: keyof CVPersonal
  label: string
  type: string
  placeholder: string
  required: boolean
}> = [
  { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Jane Doe', required: true },
  { key: 'email', label: 'Email', type: 'email', placeholder: 'jane@example.com', required: true },
  { key: 'phone', label: 'Phone', type: 'tel', placeholder: '+1 234 567 8900', required: true },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'New York, NY', required: true },
  { key: 'linkedin', label: 'LinkedIn', type: 'url', placeholder: 'linkedin.com/in/janedoe', required: false },
  { key: 'website', label: 'Website', type: 'url', placeholder: 'janedoe.dev', required: false },
]

function PersonalStep() {
  const personal = useCVStore((s) => s.personal)
  const [touched, setTouched] = useState<Partial<Record<keyof CVPersonal, boolean>>>({})
  const errors = validatePersonal(personal)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Personal Information</h2>
        <p className="text-sm text-slate-500">Basic contact details for your CV header.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const error = touched[field.key] ? errors[field.key] : undefined

          return (
            <label key={field.key} className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">
                {field.label}
                {field.required ? <span className="text-red-500"> *</span> : null}
              </span>
              <input
                type={field.type}
                value={personal[field.key]}
                placeholder={field.placeholder}
                onChange={(e) => cvActions.setPersonalField(field.key, e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, [field.key]: true }))}
                className={[
                  'w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors',
                  error
                    ? 'border-red-300 focus:border-red-500'
                    : 'border-slate-200 focus:border-slate-400',
                ].join(' ')}
              />
              {error ? <p className="text-xs text-red-500">{error}</p> : null}
            </label>
          )
        })}
      </div>
    </div>
  )
}
