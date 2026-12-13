import { useEffect, useId, useRef } from 'react'
import { DEFAULT_STYLE_OPTIONS } from '~/cv'
import { legendClass } from '~/editor/design/choice-styles'
import { useDesignActions } from '~/editor/design/use-design-actions'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { accentPresets, contrastRatio, isHexColor, MIN_TEXT_CONTRAST, PAGE_COLOR, readableShade } from '~/render'
import { useAnnounce } from '~/ui/announcer'
import { descriptionClass, focusRing, keepColorsClass, secondaryButtonClass } from '~/ui/styles'

function formatRatio(ratio: number): string {
  return `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1`
}

const swatchClass = [
  'relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full ring-1 ring-black/10 dark:ring-white/20',
  'has-[:checked]:ring-2 has-[:checked]:ring-slate-900 has-[:checked]:ring-offset-2 has-[:checked]:ring-offset-white',
  'dark:has-[:checked]:ring-white dark:has-[:checked]:ring-offset-slate-900',
  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-blue-600',
  'dark:has-[:focus-visible]:outline-blue-400',
  // The colour is the content of the swatch; its checked ring also stays in forced colours.
  keepColorsClass,
].join(' ')

/**
 * The warning when text in the accent colour is hard to read on the white
 * page, and the fix. It is announced one time when the colour becomes hard to
 * read, not on each change of the colour (the colour input changes on each
 * move in the picker).
 */
function ContrastCheck({ color, onFix }: { color: string; onFix: (color: string) => void }) {
  const ratio = contrastRatio(color, PAGE_COLOR)
  const shade = readableShade(color)
  const low = ratio !== null && ratio < MIN_TEXT_CONTRAST && shade !== null
  const announce = useAnnounce()
  const wasLow = useRef(low)
  useEffect(() => {
    if (low && !wasLow.current) announce(`Text in this colour is hard to read on the white page. A darker shade is available.`)
    wasLow.current = low
  }, [low, announce])
  return (
    <div>
      {low ? (
        <div className="mt-3 flex flex-col items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
          <p>
            Text in this colour is hard to read on the white page: the contrast is {formatRatio(ratio)}. Titles need at
            least {MIN_TEXT_CONTRAST}:1.
          </p>
          <button type="button" onClick={() => onFix(shade)} className={secondaryButtonClass}>
            <span aria-hidden className="size-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: shade }} />
            Use a darker shade ({shade})
          </button>
        </div>
      ) : null}
    </div>
  )
}

/** The accent colour style option: preset colours, a custom colour, and a contrast check. */
export function AccentColorPicker() {
  const accent = useCVSelector((cv) => cv.styleOptions.accentColor)
  const { updateStyleOptions } = useDesignActions()
  const announce = useAnnounce()
  const name = useId()
  const customId = `${name}-custom`
  const customInput = useRef<HTMLInputElement>(null)
  const color = isHexColor(accent) ? accent.toLowerCase() : DEFAULT_STYLE_OPTIONS.accentColor
  const setAccent = (accentColor: string) => updateStyleOptions({ accentColor })

  return (
    <fieldset>
      <legend className={legendClass}>Accent colour</legend>
      <div className="flex flex-wrap items-center gap-3">
        {accentPresets.map((preset) => (
          <label key={preset.color} title={preset.name} className={swatchClass} style={{ backgroundColor: preset.color }}>
            <input
              type="radio"
              name={name}
              value={preset.color}
              checked={preset.color === color}
              onChange={() => setAccent(preset.color)}
              className="sr-only"
            />
            <span className="sr-only">{preset.name}</span>
          </label>
        ))}
        <span className="flex items-center gap-2">
          <input
            ref={customInput}
            id={customId}
            type="color"
            value={color}
            onChange={(event) => setAccent(event.target.value)}
            className={`h-9 w-12 cursor-pointer rounded-lg border border-slate-500 bg-white p-1 dark:bg-slate-900 ${focusRing}`}
          />
          <label htmlFor={customId} className="text-sm text-slate-700 dark:text-slate-200">
            Custom colour <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{color}</span>
          </label>
        </span>
      </div>
      <p className={`mt-2 ${descriptionClass}`}>The colour of titles and lines in the PDF.</p>
      <ContrastCheck
        color={color}
        onFix={(shade) => {
          setAccent(shade)
          announce(`Accent colour changed to ${shade}`)
          // The warning and its button go away: the focus goes to the colour that changed.
          customInput.current?.focus()
        }}
      />
    </fieldset>
  )
}
