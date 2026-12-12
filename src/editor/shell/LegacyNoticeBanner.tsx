import { Info, X } from 'lucide-react'
import { useState } from 'react'
import type { LegacyNotice } from '~/editor/session/legacy-notice'
import { iconButtonClass } from '~/editor/ui/styles'

const TONE_CLASS: Record<LegacyNotice['tone'], string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-100',
  warning: 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100',
}

/** Tells the user what happened to the CV of the old version of the app. The user can close it. */
export function LegacyNoticeBanner({ notice }: { notice: LegacyNotice }) {
  const [open, setOpen] = useState(true)
  if (!open) return null
  return (
    <div role="status" className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${TONE_CLASS[notice.tone]}`}>
      <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
      <p className="flex-1">{notice.text}</p>
      <button type="button" className={`${iconButtonClass} -my-2 -mr-2 text-current`} onClick={() => setOpen(false)} aria-label="Close message">
        <X aria-hidden className="size-4" />
      </button>
    </div>
  )
}
