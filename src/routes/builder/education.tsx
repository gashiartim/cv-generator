import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'
import { DatePicker } from '~/components/ui/DatePicker'

export const Route = createFileRoute('/builder/education')({
  component: EducationStep,
})

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-slate-400'

function EducationStep() {
  const education = useCVStore((s) => s.education)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Education</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Add your educational background, starting with the most recent.
        </p>
      </div>

      <div className="space-y-4">
        {education.map((item, index) => (
          <div
            key={item.id}
            className="space-y-3 rounded-lg border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {item.school || item.degree
                  ? `${item.degree || 'Degree'} — ${item.school || 'School'}`
                  : `Education ${index + 1}`}
              </span>
              {education.length > 1 && (
                <button
                  type="button"
                  onClick={() => cvActions.removeEducation(item.id)}
                  className="text-xs text-red-400 hover:text-red-600"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">School *</span>
                <input type="text" value={item.school} placeholder="MIT"
                  onChange={(e) => cvActions.updateEducation(item.id, { school: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Degree *</span>
                <input type="text" value={item.degree} placeholder="B.Sc."
                  onChange={(e) => cvActions.updateEducation(item.id, { degree: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Field *</span>
                <input type="text" value={item.field} placeholder="Computer Science"
                  onChange={(e) => cvActions.updateEducation(item.id, { field: e.target.value })}
                  className={inputCls}
                />
              </label>
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Start *</span>
                <DatePicker
                  value={item.startDate}
                  onChange={(v) => cvActions.updateEducation(item.id, { startDate: v })}
                />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">End *</span>
                <DatePicker
                  value={item.endDate}
                  onChange={(v) => cvActions.updateEducation(item.id, { endDate: v })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  GPA <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                </span>
                <input type="text" value={item.gpa ?? ''} placeholder="3.9 / 4.0"
                  onChange={(e) => cvActions.updateEducation(item.id, { gpa: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Honors / Awards <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                </span>
                <input type="text" value={item.honors ?? ''} placeholder="Magna Cum Laude"
                  onChange={(e) => cvActions.updateEducation(item.id, { honors: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => cvActions.addEducation()}
        className="rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700 dark:border-slate-600 dark:text-slate-400 dark:hover:border-slate-500 dark:hover:text-slate-300"
      >
        + Add another education
      </button>
    </div>
  )
}
