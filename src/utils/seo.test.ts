import { describe, expect, it } from 'vitest'
import { generateSEO } from '~/utils/seo'

describe('generateSEO', () => {
  it('sets the title and description tags', () => {
    const meta = generateSEO({ title: 'Hello', description: 'A page' })

    expect(meta).toContainEqual({ title: 'Hello' })
    expect(meta).toContainEqual({ name: 'description', content: 'A page' })
  })

  it('leaves out tags that have no content', () => {
    const meta = generateSEO({ title: 'Hello' })

    expect(meta.some((tag) => 'name' in tag && tag.name === 'description')).toBe(false)
  })
})
