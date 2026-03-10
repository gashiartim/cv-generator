import { Link, useLocation } from '@tanstack/react-router'
import { Check, ArrowLeft, ArrowRight, Eye } from 'lucide-react'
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
  const isFirst = currentIndex === 0
  const isLast = currentIndex === builderSteps.length - 1

  return (
    <nav className="space-y-4">
      {/* Step indicators */}
      <div className="relative flex items-center">
        {/* Connecting line */}
        <div className="absolute left-0 right-0 top-4 h-0.5 bg-slate-200 dark:bg-slate-700" aria-hidden />
        <div
          className="absolute left-0 top-4 h-0.5 bg-emerald-400 transition-all duration-500"
          style={{ width: `${(Math.max(0, currentIndex) / (builderSteps.length - 1)) * 100}%` }}
          aria-hidden
        />

        <div className="relative z-10 flex w-full justify-between">
          {builderSteps.map((step, index) => {
            const isActive = index === currentIndex
            const complete = isStepComplete(state, step.id)
            const isPast = index < currentIndex

            return (
              <Link key={step.id} to={step.path} className="flex flex-col items-center gap-1.5">
                <span
                  className={[
                    'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-200',
                    isActive
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                      : complete || isPast
                        ? 'border-emerald-400 bg-emerald-400 text-white'
                        : 'border-slate-300 bg-white text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400',
                  ].join(' ')}
                >
                  {complete && !isActive ? <Check size={14} strokeWidth={3} /> : index + 1}
                </span>
                <span
                  className={[
                    'hidden text-[10px] font-medium uppercase tracking-wide sm:block',
                    isActive
                      ? 'text-slate-900 dark:text-white'
                      : complete
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500',
                  ].join(' ')}
                >
                  {step.title}
                </span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between gap-3">
        {!isFirst ? (
          <Link
            to={getPreviousBuilderStepPath(pathname)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft size={14} />
            Back
          </Link>
        ) : (
          <div />
        )}

        {isLast ? (
          <Link
            to="/preview"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md"
          >
            <Eye size={15} />
            Preview CV
          </Link>
        ) : (
          <Link
            to={getNextBuilderStepPath(pathname)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Next
            <ArrowRight size={14} />
          </Link>
        )}
      </div>
    </nav>
  )
}
