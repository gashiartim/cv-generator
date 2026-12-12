import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { describe, expect, it } from 'vitest'
import { moveSection, renameSection, setSectionVisible, setTemplate, type CV, type SectionType } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createExampleCV } from '~/examples/example-cv'
import type { PdfBytes } from '~/render/renderer'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { flatText, readPdf } from '~/render/testing/read-pdf'
import { templates } from '~/render/templates/registry'

const NOW = '2026-01-15T10:00:00.000Z'
const TIMEOUT = 30_000

const idOf = (cv: CV, type: SectionType) => cv.sections.find((section) => section.type === type)!.id

/**
 * The example CV after the section controls of the editor (#10): Volunteering
 * (custom) first, Summary after Education, Experience renamed, Projects hidden.
 */
function changedExampleCV(): CV {
  let cv = createExampleCV({ now: NOW, newId: sequentialIds() })
  cv = moveSection(cv, idOf(cv, 'custom'), 0)
  cv = moveSection(cv, idOf(cv, 'summary'), cv.sections.findIndex((section) => section.type === 'education'))
  cv = renameSection(cv, idOf(cv, 'experience'), 'Work history')
  return setSectionVisible(cv, idOf(cv, 'projects'), false)
}

/** Each string must come after the previous one. Returns the strings that are missing or out of order. */
function outOfOrder(text: string, expected: readonly string[]): string[] {
  const problems: string[] = []
  let from = 0
  for (const part of expected) {
    const index = text.indexOf(part, from)
    if (index === -1) problems.push(part)
    else from = index + part.length
  }
  return problems
}

/** The name of the font of each text piece, for example "Inter-Bold". */
async function fontsOfText(bytes: PdfBytes): Promise<Map<string, string>> {
  const task = getDocument({ data: bytes.slice(), fontExtraProperties: true })
  const document = await task.promise
  try {
    const page = await document.getPage(1)
    await page.getOperatorList()
    const content = await page.getTextContent()
    const fonts = new Map<string, string>()
    for (const item of content.items) {
      if (!('str' in item) || item.str.trim() === '') continue
      const font = page.commonObjs.get(item.fontName) as { name?: string }
      fonts.set(item.str.trim(), font.name ?? '')
    }
    return fonts
  } finally {
    await task.destroy()
  }
}

describe.each(templates)('the $name template after section changes', (template) => {
  const renderer = createNodeRenderer()
  const render = (cv: CV) => renderer.render(setTemplate(cv, template.id))

  it(
    'reads the sections in the new order, with the new title, and leaves out the hidden section',
    async () => {
      const text = flatText(await readPdf(await render(changedExampleCV())))
      expect(
        outOfOrder(text, [
          'Jane Doe',
          'jane.doe@example.com',
          'Volunteering',
          'Code Club mentor',
          'Work history',
          'Acme Ltd',
          'Education',
          'University of Leeds',
          'Summary',
          'Frontend engineer with',
        ]),
      ).toEqual([])
      expect(text).not.toMatch(/\bExperience\b/)
      expect(text).not.toContain('Formwise')
    },
    TIMEOUT,
  )

  it(
    'shows bold and italic text of a paragraph in the bold and italic fonts',
    async () => {
      const fonts = await fontsOfText(await render(createExampleCV({ now: NOW, newId: sequentialIds() })))
      expect(fonts.get('8 years')).toMatch(/Bold/)
      expect(fonts.get('accessible')).toMatch(/Italic/)
      expect(fonts.get('Frontend engineer with')).not.toMatch(/Bold|Italic/)
    },
    TIMEOUT,
  )
})
