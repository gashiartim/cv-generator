import { Link } from '@tanstack/react-router'
import { useScrolled } from '~/components/use-scrolled'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

const navLinkClass = `inline-flex min-h-10 items-center rounded-md px-2 text-[0.9375rem] text-ink-soft hover:text-ink hover:underline hover:underline-offset-4 ${focusRing}`

/**
 * The site header of every page: the product name (to the landing page) and
 * the CV list. It has no border on the page background; after the page
 * scrolls, it gets a solid surface and a thin line, so content never shows
 * behind the links.
 */
export function SiteHeader() {
  const scrolled = useScrolled()
  return (
    <header
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-40 bg-canvas/0 transition-[background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-scrolled:bg-canvas data-scrolled:shadow-[0_1px_0_var(--rule)] motion-reduce:transition-none"
    >
      <nav aria-label="Site" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-3 sm:px-6">
        <Link
          to="/"
          activeOptions={{ exact: true }}
          className={`inline-flex min-h-10 items-center rounded-md px-2 font-display text-[1.75rem] leading-none font-bold tracking-[-0.03em] text-ink ${focusRing}`}
        >
          CraftCV
        </Link>
        <Link
          to="/cvs"
          activeOptions={{ exact: true }}
          activeProps={{ className: 'font-bold text-ink underline decoration-accent decoration-2 underline-offset-4' }}
          className={navLinkClass}
        >
          Your CVs
        </Link>
      </nav>
    </header>
  )
}
