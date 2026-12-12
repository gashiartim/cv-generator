import type { LucideIcon } from 'lucide-react'
import { focusRing } from '~/ui/styles'

type ChoiceButtonProps = {
  Icon: LucideIcon
  title: string
  description: string
  disabled: boolean
  onClick: () => void
}

/** A large button for one choice of the start screen. */
export function ChoiceButton({ Icon, title, description, disabled, onClick }: ChoiceButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-full w-full items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-70 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-500 dark:hover:bg-slate-800 ${focusRing}`}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="flex flex-col gap-1">
        <span className="font-semibold text-slate-900 dark:text-white">{title}</span>
        <span className="text-sm text-slate-600 dark:text-slate-300">{description}</span>
      </span>
    </button>
  )
}
