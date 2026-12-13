import { smallClass } from '~/landing/styles'

/** Two real hint messages of the Editor (src/hints/rules). */
const HINTS = [
  {
    message: 'The Summary section is empty. Two or three sentences about who you are help a reader at once.',
    place: 'Summary',
  },
  {
    message: 'Add an email or a phone number to the contact details, so that an employer can reach you.',
    place: 'Contact details',
  },
]

/** A drawing of the Hints panel. Decoration only. */
export function HintsSketch() {
  return (
    <div aria-hidden className={`flex flex-col rounded-2xl bg-surface p-6 shadow-sheet ${smallClass}`}>
      <span className="text-lg font-bold">Hints</span>
      <span className="text-ink-soft">{HINTS.length} hints</span>
      {HINTS.map(({ message, place }) => (
        <div key={place} className="mt-4 flex flex-col gap-1.5 border-t border-rule pt-4">
          <span>{message}</span>
          <span className="font-bold text-accent underline underline-offset-4">Go to {place}</span>
        </div>
      ))}
    </div>
  )
}
