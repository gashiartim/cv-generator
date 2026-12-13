import { describe, expect, it } from 'vitest'
import { createSkill, setTemplate, type CV, type EntryOf } from '~/cv'
import { createLongCV } from '~/examples/long-cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { flatText, readPdf } from '~/render/testing/read-pdf'

const NOW = '2026-01-15T10:00:00.000Z'
const TIMEOUT = 30_000

/** The long CV with so many skill groups that the narrow column also needs more than one page. */
function longSidebarCV(): CV {
  const newId = sequentialIds()
  const cv = createLongCV({ now: NOW, newId, jobCount: 3 })
  const groups: EntryOf<'skills'>[] = Array.from({ length: 70 }, (_, index) => ({
    id: newId(),
    name: `Group ${index + 1}`,
    skills: [createSkill(newId, `Skill ${index + 1}`)],
  }))
  return setTemplate(
    {
      ...cv,
      sections: cv.sections.map((section) =>
        section.type === 'skills' ? { ...section, content: { entries: groups } } : section,
      ),
    },
    'sidebar',
  )
}

describe('the Sidebar template', () => {
  it(
    'continues a long narrow column on the next page, cuts nothing, and keeps the main column',
    async () => {
      const pdf = await readPdf(await createNodeRenderer().render(longSidebarCV()))
      expect(pdf.pageCount).toBeGreaterThan(1)

      const text = flatText(pdf)
      const skills = Array.from({ length: 70 }, (_, index) => `Group ${index + 1}: Skill ${index + 1}`)
      let from = 0
      for (const skill of skills) {
        const index = text.indexOf(skill, from)
        expect(index, skill).toBeGreaterThanOrEqual(0)
        from = index + skill.length
      }
      expect(text).toContain('Job 3 bullet 4')
      expect(text).toContain('Teach children aged 9 to 13 to code')
      // The narrow column of page 2 is read before the main column of page 2.
      const page2 = pdf.pieces.filter((piece) => piece.page === 2)
      expect(page2.some((piece) => piece.text.includes('Skill 70'))).toBe(true)
    },
    TIMEOUT,
  )
})
