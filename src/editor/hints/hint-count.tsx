import { useHints } from '~/editor/hints/use-hints'

/** The number of hints as words: "No hints", "1 hint", "3 hints". */
export function hintCountText(count: number): string {
  if (count === 0) return 'No hints'
  return count === 1 ? '1 hint' : `${count} hints`
}

/**
 * The hint count of the Hints tab: the number, and the words for a screen
 * reader. With no hints, only the words (hidden). Not a live region: a change
 * while the user types is not announced.
 */
export function HintCount() {
  const count = useHints().length
  return (
    <>
      {count > 0 ? (
        <span aria-hidden className="min-w-5 rounded-full bg-accent px-1.5 text-center text-xs leading-5 font-bold text-accent-ink tabular-nums">
          {count}
        </span>
      ) : null}
      <span className="sr-only">, {hintCountText(count)}</span>
    </>
  )
}
