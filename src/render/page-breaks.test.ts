import { describe, expect, it } from 'vitest'
import { richTextFromPlain, setSummaryText, setTemplate, type CV } from '~/cv'
import { createExampleCV } from '~/examples/example-cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { orphanTitles, separatedHeadings, type HeadingWithContent } from '~/render/testing/page-breaks'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { readPdf, type ReadPdf } from '~/render/testing/read-pdf'
import { templates } from '~/render/templates/registry'

const NOW = '2026-01-15T10:00:00.000Z'

/** About two thirds of a line: each step moves the page break a little up the CV. */
const STEP_TEXT = 'Extra words that make the summary a little longer.'
const STEPS = 48

/** The example CV with a summary that grows by `steps` short sentences. */
function growingCV(steps: number): CV {
  const cv = createExampleCV({ now: NOW, newId: sequentialIds() })
  const summary = cv.sections.find((section) => section.type === 'summary')!
  const text = ['Frontend engineer.', ...Array.from({ length: steps }, () => STEP_TEXT)].join(' ')
  return setSummaryText(cv, summary.id, richTextFromPlain(text))
}

/** Entry headings of the example CV and the first line of their content. */
const HEADINGS: HeadingWithContent[] = [
  { after: 'Experience', heading: 'Senior Frontend Engineer', firstContent: 'Lead of the design system team.' },
  { after: 'Lead of the design system team.', heading: 'Frontend Developer', firstContent: 'Moved the dashboard' },
  { after: 'Education', heading: 'BSc, Computer Science', firstContent: 'First-class honours' },
  { after: 'Projects', heading: 'Formwise', firstContent: 'An accessible form library' },
  { after: 'Certifications', heading: 'Certified Accessibility Specialist', firstContent: 'Credential ID' },
  { after: 'Publications', heading: 'Forms that everyone can use', firstContent: 'Jane Doe, John Smith' },
  { after: 'Volunteering', heading: 'Code Club mentor', firstContent: 'Teach children' },
]

/** The first section title on page 2: where the page break fell. */
function firstTitleOnPage2(pdf: ReadPdf, titles: readonly string[]): string | undefined {
  return pdf.pieces.find((piece) => piece.page === 2 && titles.includes(piece.text.trim()))?.text
}

describe.each(templates)('page breaks in the $name template', (template) => {
  it('never leaves a section title or an entry heading apart from its content', async () => {
    const renderer = createNodeRenderer()
    const titles = growingCV(0).sections.map((section) => section.title)
    const problems: string[] = []
    const breakPoints = new Set<string>()

    for (let steps = 0; steps <= STEPS; steps++) {
      const pdf = await readPdf(await renderer.render(setTemplate(growingCV(steps), template.id)))
      const found = [...orphanTitles(pdf, titles), ...separatedHeadings(pdf, HEADINGS)]
      problems.push(...found.map((problem) => `${steps} steps: ${problem}`))
      const breakPoint = firstTitleOnPage2(pdf, titles)
      if (breakPoint) breakPoints.add(breakPoint)
    }

    expect(problems).toEqual([])
    // The sweep must move the page break across several sections, or it proves nothing.
    expect(breakPoints.size).toBeGreaterThanOrEqual(4)
  }, 120_000)
})
