import { columnClass, landingFocusRing, smallClass } from '~/landing/styles'

/** The page footer, as the colophon of a book: who made it and the type. */
export function Colophon() {
  return (
    <footer className="border-t border-rule">
      <div className={`${columnClass} flex flex-col gap-2 py-10 text-ink-soft sm:flex-row sm:justify-between ${smallClass}`}>
        <p>
          This page is set in Source Serif 4 and Inter, the fonts of the CV templates. Both fonts are under the SIL Open
          Font License and come from CraftCV itself.
        </p>
        <p className="shrink-0">
          Made by{' '}
          <a
            href="https://www.artimgashi.dev"
            className={`rounded-sm text-ink underline decoration-accent underline-offset-4 ${landingFocusRing}`}
          >
            artimgashi.dev
          </a>
        </p>
      </div>
    </footer>
  )
}
