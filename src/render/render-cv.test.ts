import { describe, expect, it } from 'vitest'
import { createCV, setSectionVisible, setTemplate, toPlainText, updateContactDetails, type CV } from '~/cv'
import { createExampleCV } from '~/examples/example-cv'
import { createLongCV } from '~/examples/long-cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createNodeRenderer, TEST_PDF_LANGUAGE } from '~/render/testing/node-renderer'
import { flatText, readPdf } from '~/render/testing/read-pdf'
import { templates } from '~/render/templates/registry'

const NOW = '2026-01-15T10:00:00.000Z'
const TIMEOUT = 30_000

const exampleCV = () => createExampleCV({ now: NOW, newId: sequentialIds() })

/** The token as the professional title, the location and a new first bullet of the first job. */
function withLongWord(cv: CV, token: string): CV {
  const changed = updateContactDetails(cv, { professionalTitle: token, location: token })
  return {
    ...changed,
    sections: changed.sections.map((section) => {
      if (section.type !== 'experience') return section
      const [first, ...rest] = section.content.entries
      if (!first) return section
      const bullet = { id: 'long-word-bullet', text: [{ text: `See ${token} for details` }] }
      return { ...section, content: { entries: [{ ...first, bullets: [bullet, ...first.bullets] }, ...rest] } }
    }),
  }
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

/** The reading order of the example CV: contact details, then each section in CV order. */
const EXAMPLE_READING_ORDER = [
  'Jane Doe',
  'Senior Frontend Engineer',
  'jane.doe@example.com',
  '+44 20 7946 0958',
  'London, UK',
  'LinkedIn',
  'github.com/janedoe',
  'Summary',
  'Frontend engineer with 8 years of experience in accessible web apps. Maintainer of an open-source form library.',
  'Experience',
  'Senior Frontend Engineer',
  'Mar 2021 – Present',
  'Acme Ltd',
  'Lead of the design system team.',
  'Built a component library used by 14 product teams',
  'Cut the bundle size of the checkout by 38%',
  'Frontend Developer',
  'Sep 2017 – Feb 2021',
  'Globex',
  'Moved the dashboard from AngularJS to React',
  'Education',
  'BSc, Computer Science',
  'University of Leeds',
  'First-class honours',
  'Skills',
  'Frontend: TypeScript, React, CSS',
  'Testing: Vitest, Playwright',
  'Projects',
  'Formwise',
  'github.com/janedoe/formwise',
  'An accessible form library for React.',
  'Languages',
  'English (Native), German (Advanced)',
  'Certifications',
  'Certified Accessibility Specialist',
  'IAAP',
  'Credential ID: CPACC-1234',
  'Publications',
  'Forms that everyone can use',
  'Frontend Conf',
  'Jane Doe, John Smith',
  'Volunteering',
  'Code Club mentor',
  'Teach children aged 9 to 13 to code',
]

/**
 * The reading order of the example CV in Sidebar (two columns): the narrow
 * column first (contact details, then Skills and Languages), then the main
 * column (the other sections in CV order). Contact details stay at the top.
 */
const SIDEBAR_READING_ORDER = [
  'Jane Doe',
  'Senior Frontend Engineer',
  'jane.doe@example.com',
  '+44 20 7946 0958',
  'London, UK',
  'LinkedIn',
  'github.com/janedoe',
  'Skills',
  'Frontend: TypeScript, React, CSS',
  'Testing: Vitest, Playwright',
  'Languages',
  'English (Native)',
  'German (Advanced)',
  'Summary',
  'Frontend engineer with 8 years of experience in accessible web apps. Maintainer of an open-source form library.',
  'Experience',
  'Senior Frontend Engineer',
  'Mar 2021 – Present',
  'Acme Ltd',
  'Lead of the design system team.',
  'Built a component library used by 14 product teams',
  'Cut the bundle size of the checkout by 38%',
  'Frontend Developer',
  'Sep 2017 – Feb 2021',
  'Globex',
  'Moved the dashboard from AngularJS to React',
  'Education',
  'BSc, Computer Science',
  'University of Leeds',
  'First-class honours',
  'Projects',
  'Formwise',
  'github.com/janedoe/formwise',
  'An accessible form library for React.',
  'Certifications',
  'Certified Accessibility Specialist',
  'IAAP',
  'Credential ID: CPACC-1234',
  'Publications',
  'Forms that everyone can use',
  'Frontend Conf',
  'Jane Doe, John Smith',
  'Volunteering',
  'Code Club mentor',
  'Teach children aged 9 to 13 to code',
]

/** Templates with a different reading order than the CV order (for example two columns). */
const READING_ORDERS: Readonly<Record<string, readonly string[]>> = {
  sidebar: SIDEBAR_READING_ORDER,
}

describe.each(templates)('the $name template', (template) => {
  const renderer = createNodeRenderer()
  const render = (cv: CV) => renderer.render(setTemplate(cv, template.id))

  it(
    'gives a PDF whose extracted text has the correct reading order',
    async () => {
      const pdf = await readPdf(await render(exampleCV()))
      expect(outOfOrder(flatText(pdf), READING_ORDERS[template.id] ?? EXAMPLE_READING_ORDER)).toEqual([])
    },
    TIMEOUT,
  )

  it(
    'has working links, a title from the name and the document language',
    async () => {
      const pdf = await readPdf(await render(exampleCV()))
      expect(pdf.links).toEqual(
        expect.arrayContaining([
          'mailto:jane.doe@example.com',
          'https://www.linkedin.com/in/janedoe',
          'https://github.com/janedoe',
          'https://github.com/janedoe/forms',
          'https://github.com/janedoe/formwise',
        ]),
      )
      expect(pdf.title).toBe('Jane Doe – CV')
      expect(pdf.language).toBe(TEST_PDF_LANGUAGE)
    },
    TIMEOUT,
  )

  it(
    'keeps every character of a word longer than one line, with no hyphen added',
    async () => {
      const token = `https://example.com/${'a1b2c3d4e5'.repeat(28)}`
      const cv = withLongWord(exampleCV(), token)
      const text = flatText(await readPdf(await render(cv)))
      const withoutLineBreaks = text.replace(/\s+/g, '')
      expect(token.length).toBeGreaterThanOrEqual(300)
      expect(withoutLineBreaks.split(token).length - 1).toBe(3)
    },
    TIMEOUT,
  )

  it(
    'leaves out hidden sections',
    async () => {
      const cv = exampleCV()
      const projects = cv.sections.find((section) => section.type === 'projects')!
      const pdf = await readPdf(await render(setSectionVisible(cv, projects.id, false)))
      expect(flatText(pdf)).not.toContain('Formwise')
    },
    TIMEOUT,
  )

  it(
    'renders an empty CV as one page with no section titles',
    async () => {
      const cv = createCV({ now: NOW, newId: sequentialIds() })
      const pdf = await readPdf(await render(cv))
      expect(pdf.pageCount).toBe(1)
      expect(flatText(pdf)).toBe('')
    },
    TIMEOUT,
  )

  it(
    'continues a long CV on more pages and cuts no content',
    async () => {
      const cv = createLongCV({ now: NOW, newId: sequentialIds() })
      const pdf = await readPdf(await render(cv))
      expect(pdf.pageCount).toBeGreaterThan(1)

      const experience = cv.sections.find((section) => section.type === 'experience')
      if (experience?.type !== 'experience') throw new Error('No Experience section')
      const allBullets = experience.content.entries.flatMap((entry) => entry.bullets.map((bullet) => toPlainText(bullet.text)))
      expect(allBullets.length).toBeGreaterThan(40)
      expect(outOfOrder(flatText(pdf), allBullets)).toEqual([])
    },
    TIMEOUT,
  )
})

describe('template selection', () => {
  it(
    'renders a CV with an unknown template id with the default template',
    async () => {
      const cv = setTemplate(exampleCV(), 'no-such-template')
      const pdf = await readPdf(await createNodeRenderer().render(cv))
      expect(flatText(pdf)).toContain('Jane Doe')
    },
    TIMEOUT,
  )
})
