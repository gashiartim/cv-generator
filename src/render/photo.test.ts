import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { describe, expect, it } from 'vitest'
import { setPhoto, setShowPhoto, setTemplate, type CV } from '~/cv'
import { createExampleCV } from '~/examples/example-cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import type { PdfBytes } from '~/render/renderer'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { flatText, readPdf } from '~/render/testing/read-pdf'
import { templates } from '~/render/templates/registry'

const NOW = '2026-01-15T10:00:00.000Z'
const TIMEOUT = 30_000

/** A valid 1 × 1 PNG. */
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
/** WebP: allowed in the model, not drawable by the PDF library. */
const WEBP = 'data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA='

/** The number of images that the PDF draws, on all pages. */
async function imageCount(bytes: PdfBytes): Promise<number> {
  const task = getDocument({ data: bytes.slice() })
  const document = await task.promise
  try {
    let count = 0
    for (let number = 1; number <= document.numPages; number++) {
      const { fnArray } = await (await document.getPage(number)).getOperatorList()
      count += fnArray.filter((op) => op === OPS.paintImageXObject || op === OPS.paintInlineImageXObject).length
    }
    return count
  } finally {
    await task.destroy()
  }
}

function withPhoto(dataUrl: string, show: boolean): CV {
  const cv = createExampleCV({ now: NOW, newId: sequentialIds() })
  return setShowPhoto(setPhoto(cv, { dataUrl }), show)
}

describe.each(templates)('the photo in the $name template', (template) => {
  const render = (cv: CV) => createNodeRenderer().render(setTemplate(cv, template.id))

  it(
    template.showsPhoto ? 'is drawn when the user shows it' : 'is never drawn: the template has no photo position',
    async () => {
      expect(await imageCount(await render(withPhoto(PNG, true)))).toBe(template.showsPhoto ? 1 : 0)
    },
    TIMEOUT,
  )

  it(
    'is not drawn when the user hides it (the default)',
    async () => {
      expect(await imageCount(await render(withPhoto(PNG, false)))).toBe(0)
    },
    TIMEOUT,
  )

  it(
    'is left out, with no failure, when its format cannot be drawn',
    async () => {
      const bytes = await render(withPhoto(WEBP, true))
      expect(await imageCount(bytes)).toBe(0)
      expect(flatText(await readPdf(bytes))).toContain('Jane Doe')
    },
    TIMEOUT,
  )
})
