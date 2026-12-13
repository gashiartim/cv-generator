import { Info, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { LegacyNotice } from '~/editor/session/legacy-notice'
import { useAnnounce } from '~/ui/announcer'
import { iconButtonClass } from '~/ui/styles'

const TONE_CLASS: Record<LegacyNotice['tone'], string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-100',
  warning: 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100',
}

type LegacyNoticeBannerProps = {
  notice: LegacyNotice
  /** After the user closed the message: the caller moves the focus (the Close button is gone). */
  onClosed: () => void
}

/**
 * Tells the user what happened to the CV of the old version of the app. The
 * text is announced one time (a live region that has its text when it
 * mounts is often not read). The user can close it.
 */
export function LegacyNoticeBanner({ notice, onClosed }: LegacyNoticeBannerProps) {
  const [open, setOpen] = useState(true)
  const announce = useAnnounce()
  useEffect(() => announce(notice.text), [announce, notice.text])
  if (!open) return null
  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${TONE_CLASS[notice.tone]}`}>
      <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
      <p className="flex-1">{notice.text}</p>
      <button
        type="button"
        className={`${iconButtonClass} -my-2 -mr-2 text-current`}
        onClick={() => {
          setOpen(false)
          onClosed()
        }}
        aria-label="Close message"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  )
}
