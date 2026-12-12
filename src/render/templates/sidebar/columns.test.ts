import { describe, expect, it } from 'vitest'
import { createExampleCV } from '~/examples/example-cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import type { Section } from '~/cv'
import { columnOf, splitColumns } from '~/render/templates/sidebar/columns'

const cv = createExampleCV({ now: '2026-01-15T10:00:00.000Z', newId: sequentialIds() })

describe('the Sidebar columns', () => {
  it('puts skills and languages in the narrow column and the other sections in the main column, each in CV order', () => {
    const { sidebar, main } = splitColumns(cv.sections)
    expect(sidebar.map((section) => section.type)).toEqual(['skills', 'languages'])
    expect(main.map((section) => section.type)).toEqual(
      cv.sections.map((section) => section.type).filter((type) => type !== 'skills' && type !== 'languages'),
    )
  })

  it('puts a section type that the mapping does not name in the main column', () => {
    const unknown = { type: 'awards' } as unknown as Section
    expect(columnOf(unknown)).toBe('main')
  })

  it('keeps every section in exactly one column', () => {
    const { sidebar, main } = splitColumns(cv.sections)
    expect([...sidebar, ...main].map((section) => section.id).sort()).toEqual(cv.sections.map((section) => section.id).sort())
  })
})
