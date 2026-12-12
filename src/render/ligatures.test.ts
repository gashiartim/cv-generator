import { describe, expect, it } from 'vitest'
import {
  richTextFromPlain,
  setSummaryText,
  setTemplate,
  updateContactDetails,
  updateStyleOptions,
  type CV,
} from '~/cv'
import { createExampleCV } from '~/examples/example-cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { fontPairs } from '~/render/fonts/font-pairs'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { ligatureGlyphs } from '~/render/testing/ligature-glyphs'
import { templates } from '~/render/templates/registry'

const NOW = '2026-01-15T10:00:00.000Z'
const TIMEOUT = 30_000

/** Words with the letter pairs that many fonts draw as one ligature glyph: fi, fl, ff, ffi, ffl. */
const LIGATURE_WORDS = 'Certified office affluent baffle flow fifty'

function cvWithLigatureWords(): CV {
  const cv = createExampleCV({ now: NOW, newId: sequentialIds() })
  const summary = cv.sections.find((section) => section.type === 'summary')!
  const titled = updateContactDetails(cv, { professionalTitle: LIGATURE_WORDS })
  return setSummaryText(titled, summary.id, richTextFromPlain(LIGATURE_WORDS))
}

describe.each(templates)('the $name template', (template) => {
  it.each(fontPairs)(
    'draws each letter as its own glyph, so text readers keep every letter ($label font pair)',
    async (pair) => {
      const cv = updateStyleOptions(setTemplate(cvWithLigatureWords(), template.id), { fontPairId: pair.id })
      expect(await ligatureGlyphs(await createNodeRenderer().render(cv))).toEqual([])
    },
    TIMEOUT,
  )
})
