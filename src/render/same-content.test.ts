import { describe, expect, it } from 'vitest'
import { setTemplate, type CV } from '~/cv'
import { createExampleCV } from '~/examples/example-cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { flatText, readPdf } from '~/render/testing/read-pdf'
import { templates } from '~/render/templates/registry'

const NOW = '2026-01-15T10:00:00.000Z'
const TIMEOUT = 30_000

/** The words of the text, sorted, with no punctuation: the content without the look or the order. */
function words(text: string): string[] {
  return (text.match(/[\p{L}\p{N}@.+/:_-]+/gu) ?? []).filter((word) => /[\p{L}\p{N}]/u.test(word)).sort()
}

async function wordsOf(cv: CV, templateId: string): Promise<string[]> {
  const pdf = await readPdf(await createNodeRenderer().render(setTemplate(cv, templateId)))
  return words(flatText(pdf))
}

/** A template changes only the look, never the content (GLOSSARY: Template). */
describe('changing the template', () => {
  const [first, ...others] = templates

  it.each(others.map((template) => [template.name, template.id] as const))(
    'keeps all content of the CV in the %s template',
    async (_name, id) => {
      const cv = createExampleCV({ now: NOW, newId: sequentialIds() })
      expect(await wordsOf(cv, id)).toEqual(await wordsOf(cv, first!.id))
    },
    TIMEOUT,
  )
})
