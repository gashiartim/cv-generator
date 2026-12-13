import { Link } from '@tanstack/react-router'
import { focusRing } from '~/ui/styles'

const navLinkClass = `inline-flex min-h-8 items-center rounded-md px-2 text-sm text-slate-700 hover:text-slate-950 hover:underline hover:underline-offset-4 dark:text-slate-300 dark:hover:text-white ${focusRing}`

/** The site header of every page: the product name (to the landing page) and the CV list. */
export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-slate-950/70">
      <nav aria-label="Site" className="mx-auto flex max-w-7xl items-center gap-2 px-2 py-2 sm:px-4">
        <Link
          to="/"
          activeOptions={{ exact: true }}
          className={`inline-flex min-h-8 items-center rounded-md px-2 font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white ${focusRing}`}
        >
          CraftCV
        </Link>
        <Link
          to="/cvs"
          activeOptions={{ exact: true }}
          activeProps={{ className: 'font-semibold text-slate-950 underline underline-offset-4 dark:text-white' }}
          className={navLinkClass}
        >
          Your CVs
        </Link>
      </nav>
    </header>
  )
}
