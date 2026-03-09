import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { useState } from 'react'

export const Route = createFileRoute('/builder/experience')({
  component: ExperienceStep,
})

function ExperienceStep() {
  const experience = useCVStore((s) => s.experience)
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set())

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
        <h2 className="text-lg font-semibold">Work Experience</h2>
        <p className="text-sm text-slate-500">
          Add your roles starting with the most recent.
        </p>
      </div>

      <div className="space-y-4">
        {experience.map((item, index) => {
          const collapsed = collapsedIds.has(item.id)

          return (
            <div
              key={item.id}
              className="rounded-lg border border-slate-200 bg-white"
            >
              <button
                type="button"
                onClick={() => toggleCollapsed(item.id)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-slate-700"
              >
                <span>
                  {item.role || item.company
                    ? `${item.role || 'Role'} @ ${item.company || 'Company'}`
                    : `Experience ${index + 1}`}
                </span>
                <span className="text-xs text-slate-400">
                  {collapsed ? 'expand' : 'collapse'}
                </span>
              </button>

              {!collapsed && (
                <div className="space-y-3 border-t border-slate-100 px-4 py-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-600">Company *</span>
                      <input
                        type="text"
                        value={item.company}
                        placeholder="Acme Inc."
                        onChange={(e) =>
                          cvActions.updateExperience(item.id, { company: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-600">Role *</span>
                      <input
                        type="text"
                        value={item.role}
                        placeholder="Software Engineer"
                        onChange={(e) =>
                          cvActions.updateExperience(item.id, { role: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-600">Start *</span>
                      <input
                        type="text"
                        value={item.startDate}
                        placeholder="Jan 2022"
                        onChange={(e) =>
                          cvActions.updateExperience(item.id, { startDate: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-600">End</span>
                      <input
                        type="text"
                        value={item.endDate ?? ''}
                        placeholder="Dec 2023"
                        disabled={item.isCurrent}
                        onChange={(e) =>
                          cvActions.updateExperience(item.id, { endDate: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 disabled:bg-slate-50 disabled:text-slate-400"
                      />
                    </label>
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
                        className="mt-0.5"
                      />
                      <span className="text-xs text-slate-600">Current role</span>
                    </label>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-medium text-slate-600">Bullet points *</span>
                    {item.bullets.map((bullet, bulletIndex) => (
                      <div key={bulletIndex} className="flex gap-2">
                        <input
                          type="text"
                          value={bullet}
                          placeholder="Describe an achievement or responsibility..."
                          onChange={(e) =>
                            cvActions.updateExperienceBullet(item.id, bulletIndex, e.target.value)
                          }
                          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                        />
                        {item.bullets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => cvActions.removeExperienceBullet(item.id, bulletIndex)}
                            className="rounded px-2 text-xs text-red-400 hover:text-red-600"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => cvActions.addExperienceBullet(item.id)}
                      className="text-xs text-slate-500 hover:text-slate-700"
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
        className="rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700"
      >
        + Add another experience
      </button>
    </div>
  )
}
