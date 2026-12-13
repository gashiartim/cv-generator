import type { LucideIcon } from 'lucide-react'
import { BusyButton } from '~/ui/BusyButton'
import { focusRing } from '~/ui/styles'

type ChoiceButtonProps = {
  Icon: LucideIcon
  title: string
  description: string
  disabled: boolean
  onClick: () => void
}

/**
 * A large button for one choice of the start screen: a small sheet with the
 * choice's icon, the title in the display typeface and a description.
 */
export function ChoiceButton({ Icon, title, description, disabled, onClick }: ChoiceButtonProps) {
  return (
    <BusyButton
      busy={disabled}
      onClick={onClick}
      className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl bg-surface text-left shadow-sm ring-1 ring-rule transition-shadow duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-sheet motion-reduce:transition-none ${focusRing}`}
    >
      <span aria-hidden className="flex h-36 items-end justify-center bg-tint px-6 pt-6">
        <span className="flex aspect-[680/962] w-24 translate-y-1 items-center justify-center rounded-t-[3px] bg-white text-[#6b7584] shadow-sheet transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 motion-reduce:transition-none">
          <Icon className="size-7" />
        </span>
      </span>
      <span className="flex flex-col gap-1.5 p-5">
        <span className="font-display text-xl font-bold text-ink">{title}</span>
        <span className="text-[0.9375rem] text-ink-soft">{description}</span>
      </span>
    </BusyButton>
  )
}
