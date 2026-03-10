import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { DatePicker } from '~/components/ui/DatePicker'

export const Route = createFileRoute('/builder/experience')({
  component: ExperienceStep,
})

const BULLET_TIPS = [
  'Start with a strong action verb: "Led", "Built", "Reduced", "Launched".',
  'Quantify results where possible: "Reduced load time by 40%".',
  'Focus on impact, not just duties: what changed because of your work?',
  'Aim for 3–5 bullets per role for best readability.',
]

// Shared input class for dark mode
const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-slate-400'

function ExperienceStep() {
  const experience = useCVStore((s) => s.experience)
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set())
  const [tipsOpen, setTipsOpen] = useState(false)

  function toggleCollapsed(id: string) {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Work Experience</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Add your roles starting with the most recent.
        </p>
      </div>

      {/* Bullet tips expander */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-900/50 dark:bg-blue-950/30">
        <button
          type="button"
          onClick={() => setTipsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-blue-800 dark:text-blue-300"
        >
          <span>Writing great bullet points</span>
          {tipsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
        {tipsOpen && (
          <ul className="space-y-1 border-t border-blue-200 px-4 pb-3 pt-2 dark:border-blue-900/50">
            {BULLET_TIPS.map((tip, i) => (
              <li key={i} className="flex gap-2 text-xs text-blue-700 dark:text-blue-400">
                <span className="mt-0.5 shrink-0 font-bold">·</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-4">
        {experience.map((item, index) => {
          const collapsed = collapsedIds.has(item.id)

          return (
            <div
              key={item.id}
              className="rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => toggleCollapsed(item.id)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                <span>
                  {item.role || item.company
                    ? `${item.role || 'Role'} @ ${item.company || 'Company'}`
                    : `Experience ${index + 1}`}
                </span>
                <span className="text-slate-400 dark:text-slate-500">
                  {collapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                </span>
              </button>

              {!collapsed && (
                <div className="space-y-3 border-t border-slate-100 px-4 py-3 dark:border-slate-700">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Company *</span>
                      <input type="text" value={item.company} placeholder="Acme Inc."
                        onChange={(e) => cvActions.updateExperience(item.id, { company: e.target.value })}
                        className={inputCls}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Role *</span>
                      <input type="text" value={item.role} placeholder="Software Engineer"
                        onChange={(e) => cvActions.updateExperience(item.id, { role: e.target.value })}
                        className={inputCls}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Start *</span>
                      <DatePicker
                        value={item.startDate}
                        onChange={(v) => cvActions.updateExperience(item.id, { startDate: v })}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">End</span>
                      <DatePicker
                        value={item.endDate ?? ''}
                        onChange={(v) => cvActions.updateExperience(item.id, { endDate: v })}
                        disabled={item.isCurrent}
                      />
                    </div>
                    <label className="flex items-end gap-2 pb-2">
                      <input
                        type="checkbox"
                        checked={item.isCurrent}
                        onChange={(e) =>
                          cvActions.updateExperience(item.id, {
                            isCurrent: e.target.checked,
                            endDate: e.target.checked ? '' : item.endDate,
                          })
                        }
                        className="mt-0.5 accent-slate-700 dark:accent-slate-300"
                      />
                      <span className="text-xs text-slate-600 dark:text-slate-300">Current role</span>
                    </label>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Bullet points *</span>
                    {item.bullets.map((bullet, bulletIndex) => (
                      <div key={bulletIndex} className="flex gap-2">
                        <input
                          type="text"
                          value={bullet}
                          placeholder="Led migration to microservices, reducing deploy time by 60%..."
                          onChange={(e) => cvActions.updateExperienceBullet(item.id, bulletIndex, e.target.value)}
                          className={inputCls}
                        />
                        {item.bullets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => cvActions.removeExperienceBullet(item.id, bulletIndex)}
                            className="rounded px-2 text-xs text-red-400 hover:text-red-600"
                          >
                            &times;
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => cvActions.addExperienceBullet(item.id)}
                      className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      + Add bullet
                    </button>
                  </div>

                  {experience.length > 1 && (
                    <button
                      type="button"
                      onClick={() => cvActions.removeExperience(item.id)}
                      className="text-xs text-red-400 hover:text-red-600"
                    >
                      Remove this experience
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => cvActions.addExperience()}
        className="rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700 dark:border-slate-600 dark:text-slate-400 dark:hover:border-slate-500 dark:hover:text-slate-300"
      >
        + Add another experience
      </button>
    </div>
  )
}
