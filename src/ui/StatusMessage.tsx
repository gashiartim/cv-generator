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
          <Loader2 aria-hidden className="size-6 animate-spin text-slate-600 motion-reduce:animate-none dark:text-slate-300" />
        ) : null}
        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h1>
        {children ? <div className="text-sm text-slate-600 dark:text-slate-300">{children}</div> : null}
      </div>
    </main>
  )
}
