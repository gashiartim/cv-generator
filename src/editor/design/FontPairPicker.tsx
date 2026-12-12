import { useId, useMemo } from 'react'
import type { FontPairId } from '~/cv'
import { choiceCardClass, legendClass } from '~/editor/design/choice-styles'
import { cssFontFamily, fontFaceCss } from '~/editor/design/font-face-css'
import { useDesignActions } from '~/editor/design/use-design-actions'
import { renderedTemplate, useTemplateList } from '~/editor/design/use-template-list'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { fontFamilies, fontFileUrl, fontPairs, TEMPLATE_DEFAULT_FONT_PAIR, type FontPair } from '~/render'

const FONT_FACES = fontFaceCss(fontFamilies, fontFileUrl)

type FontChoice = { id: FontPairId; label: string; pair: FontPair | undefined }

/** The "template default" option names the pair of the current template, when the list is known. */
function useFontChoices(): FontChoice[] {
  const list = useTemplateList()
  const templateId = useCVSelector((cv) => cv.templateId)
  const defaultPairId = list.status === 'ready' ? renderedTemplate(list.value, templateId)?.defaultFontPairId : undefined
  return useMemo(() => {
    const defaultPair = fontPairs.find((pair) => pair.id === defaultPairId)
    const defaultChoice: FontChoice = {
      id: TEMPLATE_DEFAULT_FONT_PAIR,
      label: defaultPair ? `Template default (${defaultPair.label})` : 'Template default',
      pair: defaultPair,
    }
    return [defaultChoice, ...fontPairs.map((pair) => ({ id: pair.id, label: pair.label, pair }))]
  }, [defaultPairId])
}

function FontSample({ pair }: { pair: FontPair }) {
  return (
    <span aria-hidden className="mt-1 flex flex-col text-slate-900 dark:text-white">
      <span className="text-lg leading-tight font-bold" style={{ fontFamily: cssFontFamily(pair.heading) }}>
        Jane Doe
      </span>
      <span className="text-sm text-slate-700 dark:text-slate-300" style={{ fontFamily: cssFontFamily(pair.body) }}>
        Led a team of five engineers.
      </span>
    </span>
  )
}

/**
 * The font pair style option, with a sample in the pair's own typeface. The
 * font files are the ones of the PDF; the browser loads them only when the samples show.
 */
export function FontPairPicker() {
  const fontPairId = useCVSelector((cv) => cv.styleOptions.fontPairId)
  const { updateStyleOptions } = useDesignActions()
  const choices = useFontChoices()
  const name = useId()
  // An unknown id renders the template default.
  const selected = choices.some((choice) => choice.id === fontPairId) ? fontPairId : TEMPLATE_DEFAULT_FONT_PAIR

  return (
    <fieldset>
      <style>{FONT_FACES}</style>
      <legend className={legendClass}>Font pair</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {choices.map((choice) => (
          <label key={choice.id} className={`${choiceCardClass} min-h-11 px-3 py-2`}>
            <input
              type="radio"
              name={name}
              value={choice.id}
              checked={choice.id === selected}
              onChange={() => updateStyleOptions({ fontPairId: choice.id })}
              className="sr-only"
            />
            <span className="text-sm font-medium text-slate-900 dark:text-white">{choice.label}</span>
            {choice.pair ? <FontSample pair={choice.pair} /> : null}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
