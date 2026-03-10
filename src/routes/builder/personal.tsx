import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { validatePersonal } from '~/utils/cv-validation'
import { useState } from 'react'
import type { CVPersonal } from '~/store/cv.types'

export const Route = createFileRoute('/builder/personal')({
  component: PersonalStep,
})

type FieldConfig = {
  key: keyof CVPersonal
  label: string
  type: string
  placeholder: string
  required: boolean
  hint?: string
}

const fields: FieldConfig[] = [
  {
    key: 'name',
    label: 'Full Name',
    type: 'text',
    placeholder: 'Jane Doe',
    required: true,
  },
  {
    key: 'title',
    label: 'Professional Title',
    type: 'text',
    placeholder: 'Senior Software Engineer',
    required: false,
    hint: "Your current role or the role you're targeting.",
  },
  {
    key: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'jane@example.com',
    required: true,
  },
  {
    key: 'phone',
    label: 'Phone',
    type: 'tel',
    placeholder: '+1 234 567 8900',
    required: true,
    hint: 'Include country code for international roles.',
  },
  {
    key: 'location',
    label: 'Location',
    type: 'text',
    placeholder: 'New York, NY',
    required: true,
    hint: 'City and state/country is enough — no full address needed.',
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    type: 'url',
    placeholder: 'linkedin.com/in/janedoe',
    required: false,
  },
  {
    key: 'website',
    label: 'Website / Portfolio',
    type: 'url',
    placeholder: 'janedoe.dev',
    required: false,
  },
]

function PersonalStep() {
  const personal = useCVStore((s) => s.personal)
  const [touched, setTouched] = useState<Partial<Record<keyof CVPersonal, boolean>>>({})
  const errors = validatePersonal(personal)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Personal Information</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Basic contact details that appear in your CV header.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const error = touched[field.key] ? errors[field.key] : undefined

          return (
            <label key={field.key} className="block space-y-1">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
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
                  'bg-white text-slate-900 placeholder-slate-400',
                  'dark:bg-slate-800 dark:text-white dark:placeholder-slate-500',
                  error
                    ? 'border-red-300 focus:border-red-500 dark:border-red-500'
                    : 'border-slate-200 focus:border-slate-400 dark:border-slate-600 dark:focus:border-slate-400',
                ].join(' ')}
              />
              {error ? (
                <p className="text-xs text-red-500">{error}</p>
              ) : field.hint ? (
                <p className="text-xs text-slate-400 dark:text-slate-500">{field.hint}</p>
              ) : null}
            </label>
          )
        })}
      </div>
    </div>
  )
}
