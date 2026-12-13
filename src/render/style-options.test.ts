import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { describe, expect, it } from 'vitest'
import { DENSITIES, PAPER_SIZES, setPaperSize, setTemplate, updateStyleOptions, type PaperSize } from '~/cv'
import { createExampleCV } from '~/examples/example-cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import type { PdfBytes } from '~/render/renderer'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { flatText, readPdf } from '~/render/testing/read-pdf'
import { templates } from '~/render/templates/registry'

const NOW = '2026-01-15T10:00:00.000Z'
const TIMEOUT = 30_000

/** Width and height of each paper size, in PDF points. */
const PAGE_POINTS: Record<PaperSize, readonly [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
}

async function firstPageSize(bytes: PdfBytes): Promise<[number, number]> {
  const task = getDocument({ data: bytes.slice() })
  try {
    const page = await (await task.promise).getPage(1)
    const [left, bottom, right, top] = page.view as [number, number, number, number]
    return [right - left, top - bottom]
  } finally {
    await task.destroy()
  }
}

const combinations = PAPER_SIZES.flatMap((paperSize) => DENSITIES.map((density) => ({ paperSize, density })))

describe.each(templates)('the $name template', (template) => {
  it.each(combinations)(
    'renders the example CV on $paperSize paper at $density density',
    async ({ paperSize, density }) => {
      const cv = updateStyleOptions(
        setPaperSize(setTemplate(createExampleCV({ now: NOW, newId: sequentialIds() }), template.id), paperSize),
        { density },
      )
      const bytes = await createNodeRenderer().render(cv)
      const [width, height] = await firstPageSize(bytes)
      expect(width).toBeCloseTo(PAGE_POINTS[paperSize][0], 0)
      expect(height).toBeCloseTo(PAGE_POINTS[paperSize][1], 0)
      expect(flatText(await readPdf(bytes))).toContain('Jane Doe')
    },
    TIMEOUT,
  )

  it(
    'fits more on a page at compact density than at relaxed density',
    async () => {
      const base = setTemplate(createExampleCV({ now: NOW, newId: sequentialIds() }), template.id)
      const lastY = async (density: (typeof DENSITIES)[number]) => {
        const pdf = await readPdf(await createNodeRenderer().render(updateStyleOptions(base, { density })))
        const firstPage = pdf.pieces.filter((piece) => piece.page === 1)
        return { pages: pdf.pageCount, lowest: Math.min(...firstPage.map((piece) => piece.y)) }
      }
      const compact = await lastY('compact')
      const relaxed = await lastY('relaxed')
      // Compact text ends higher on the page (a larger y), or relaxed text needs more pages.
      expect(compact.pages < relaxed.pages || compact.lowest > relaxed.lowest).toBe(true)
    },
    TIMEOUT,
  )
})
