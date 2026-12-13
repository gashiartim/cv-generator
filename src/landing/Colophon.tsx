/** The page footer, as the colophon of a book: who made it and the type. */
export function Colophon() {
  return (
    <footer className="border-t border-(--rule)">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-10 text-sm text-(--ink-soft) sm:flex-row sm:justify-between sm:px-8">
        <p>
          This page is set in Source Serif 4. The CV templates use Inter and Source Serif 4. Both fonts are under the SIL
          Open Font License and come from CraftCV itself.
        </p>
        <p className="shrink-0">
          Made by{' '}
          <a
            href="https://www.artimgashi.dev"
            className="text-(--ink) underline decoration-(--mark) underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--mark)"
          >
            artimgashi.dev
          </a>
        </p>
      </div>
    </footer>
  )
}
