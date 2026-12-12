import { describe, expect, it } from 'vitest'
import {
  addEntry,
  addLink,
  addSection,
  createCV,
  createId,
  migrateCV,
  setSummaryText,
  updateContactDetails,
  updateEntry,
  type CV,
} from '~/cv'
import { entriesOf, sectionOfType, testContext } from '~/cv/testing/test-helpers'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { readPdf } from '~/render/testing/read-pdf'

const UNSAFE = 'javascript:alert(1)'

/** A CV with an unsafe URL in each kind of link: project, certificate, publication, contact link, rich text span. */
function cvWithUnsafeLinks(): CV {
  let cv = createCV({ now: '2026-01-01T00:00:00.000Z', locale: 'en-GB', newId: createId })
  cv = updateContactDetails(cv, { name: 'Jane' })
  cv = addLink(cv, createId, UNSAFE, 'Bad')
  cv = addLink(cv, createId, 'https://jane.dev', 'Site')
  for (const type of ['projects', 'certifications', 'publications'] as const) {
    cv = addSection(cv, createId, type)
    const sectionId = sectionOfType(cv, type).id
    cv = addEntry(cv, createId, sectionId)
    const entryId = entriesOf(cv, sectionId)[0]!.id
    const name = type === 'publications' ? { title: 'Paper' } : { name: 'Item' }
    cv = updateEntry(cv, sectionId, type, entryId, { ...name, url: UNSAFE } as never)
  }
  return setSummaryText(cv, sectionOfType(cv, 'summary').id, [
    { text: 'Click ' },
    { text: 'here', href: UNSAFE },
  ])
}

describe('unsafe link URLs', () => {
  it('a backup with javascript: in an entry link gives no such link in the model', () => {
    const backup = JSON.parse(JSON.stringify(cvWithUnsafeLinks()))
    const result = migrateCV(backup, testContext('en-GB'))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(JSON.stringify(result.cv)).not.toContain('javascript:')
    for (const type of ['projects', 'certifications', 'publications'] as const) {
      const entry = entriesOf(result.cv, sectionOfType(result.cv, type).id)[0]!
      expect(entry.url).toBe('')
    }
  })

  it('the PDF has no unsafe link, also when the model has one (second check in the render module)', async () => {
    const pdf = await readPdf(await createNodeRenderer().render(cvWithUnsafeLinks()))
    expect(pdf.links.some((link) => /^javascript:/i.test(link))).toBe(false)
    expect(pdf.links).toContain('https://jane.dev/')
  })
})
