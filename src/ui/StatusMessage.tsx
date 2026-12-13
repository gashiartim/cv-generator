import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

/** A full-page message in place of a screen (loading, not found, or an error). It is the main landmark of the page. */
export function StatusMessage({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'loading' | 'error'
  title: string
  children?: ReactNode
}) {
  return (
    <main>
      <div
        role={tone === 'error' ? 'alert' : 'status'}
        className="mx-auto flex max-w-lg flex-col items-center gap-3 px-4 py-24 text-center"
      >
        {tone === 'loading' ? (
          <Loader2 aria-hidden className="size-6 animate-spin text-ink-soft motion-reduce:animate-none" />
        ) : null}
        <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
        {children ? <div className="text-[0.9375rem] text-ink-soft">{children}</div> : null}
      </div>
    </main>
  )
}
