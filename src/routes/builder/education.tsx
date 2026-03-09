import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'

export const Route = createFileRoute('/builder/education')({
  component: EducationStep,
})

function EducationStep() {
  const education = useCVStore((s) => s.education)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Education</h2>
        <p className="text-sm text-slate-500">
          Add your educational background, starting with the most recent.
        </p>
      </div>

      <div className="space-y-4">
        {education.map((item, index) => (
          <div
            key={item.id}
            className="space-y-3 rounded-lg border border-slate-200 bg-white px-4 py-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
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
                <span className="text-xs font-medium text-slate-600">School *</span>
                <input
                  type="text"
                  value={item.school}
                  placeholder="MIT"
                  onChange={(e) =>
                    cvActions.updateEducation(item.id, { school: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">Degree *</span>
                <input
                  type="text"
                  value={item.degree}
                  placeholder="B.Sc."
                  onChange={(e) =>
                    cvActions.updateEducation(item.id, { degree: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">Field *</span>
                <input
                  type="text"
                  value={item.field}
                  placeholder="Computer Science"
                  onChange={(e) =>
                    cvActions.updateEducation(item.id, { field: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">Start *</span>
                <input
                  type="text"
                  value={item.startDate}
                  placeholder="Sep 2018"
                  onChange={(e) =>
                    cvActions.updateEducation(item.id, { startDate: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600">End *</span>
                <input
                  type="text"
                  value={item.endDate}
                  placeholder="Jun 2022"
                  onChange={(e) =>
                    cvActions.updateEducation(item.id, { endDate: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => cvActions.addEducation()}
        className="rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700"
      >
        + Add another education
      </button>
    </div>
  )
}
