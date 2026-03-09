import { Link, useLocation } from '@tanstack/react-router'
import {
  builderSteps,
  getBuilderStepIndex,
  getNextBuilderStepPath,
  getPreviousBuilderStepPath,
} from '~/components/builder/steps'
import { useCVStore } from '~/store/cv.store'
import { isStepComplete } from '~/utils/cv-validation'

export function StepNav() {
  const pathname = useLocation({ select: (loc) => loc.pathname })
  const currentIndex = getBuilderStepIndex(pathname)
  const state = useCVStore((s) => s)

  return (
    <nav className="space-y-4">
      <div className="flex items-center gap-1">
        {builderSteps.map((step, index) => {
          const isActive = index === currentIndex
          const complete = isStepComplete(state, step.id)

          return (
            <Link
              key={step.id}
              to={step.path}
              className={[
                'flex flex-1 flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs transition-colors',
                isActive
                  ? 'bg-slate-900 text-white'
                  : complete
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200',
              ].join(' ')}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wide">
                {index + 1}. {step.title}
              </span>
            </Link>
          )
        })}
      </div>

      <div className="flex justify-between">
        <Link
          to={getPreviousBuilderStepPath(pathname)}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Back
        </Link>
        <Link
          to={getNextBuilderStepPath(pathname)}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800"
        >
          {currentIndex >= builderSteps.length - 1 ? 'Preview CV' : 'Next'}
        </Link>
      </div>
    </nav>
  )
}
