import { describe, expect, it } from 'vitest'
import type { InstanceSettings } from '~/utils/instance-settings'
import { generateSEO, generateSoftwareApplicationSchema, generateWebsiteSchema, siteAddress } from '~/utils/seo'

const SITE: InstanceSettings = { siteUrl: 'https://cv.example.org', author: null }
const SITE_WITH_AUTHOR: InstanceSettings = { ...SITE, author: { name: 'Jane Doe', url: 'https://example.org/' } }

describe('generateSEO', () => {
  it('sets the title and description tags', () => {
    const meta = generateSEO(SITE, { title: 'Hello', description: 'A page' })

    expect(meta).toContainEqual({ title: 'Hello' })
    expect(meta).toContainEqual({ name: 'description', content: 'A page' })
  })

  it('leaves out tags that have no content', () => {
    const meta = generateSEO(SITE, { title: 'Hello' })

    expect(meta.some((tag) => 'name' in tag && tag.name === 'description')).toBe(false)
  })

  it('makes the page and image addresses from the site address', () => {
    const meta = generateSEO(SITE, { title: 'Hello', url: '/cvs', image: '/landing/modern.webp' })

    expect(meta).toContainEqual({ property: 'og:url', content: 'https://cv.example.org/cvs' })
    expect(meta).toContainEqual({ property: 'og:image', content: 'https://cv.example.org/landing/modern.webp' })
  })

  it('has an author tag only when the instance has an author', () => {
    const authorTag = (meta: ReturnType<typeof generateSEO>) => meta.find((tag) => 'name' in tag && tag.name === 'author')

    expect(authorTag(generateSEO(SITE, { title: 'Hello' }))).toBeUndefined()
    expect(authorTag(generateSEO(SITE_WITH_AUTHOR, { title: 'Hello' }))).toEqual({ name: 'author', content: 'Jane Doe' })
  })
})

describe('JSON-LD', () => {
  it('uses the site root of the instance', () => {
    expect(siteAddress(SITE, '/')).toBe('https://cv.example.org/')
    expect(generateWebsiteSchema(SITE).url).toBe('https://cv.example.org/')
    expect(generateSoftwareApplicationSchema(SITE, ['Classic']).url).toBe('https://cv.example.org/')
  })

  it('leaves out the author field when the instance has no author', () => {
    expect('author' in generateSoftwareApplicationSchema(SITE, ['Classic'])).toBe(false)
  })

  it('gives the author with its url when the instance has one', () => {
    expect(generateSoftwareApplicationSchema(SITE_WITH_AUTHOR, ['Classic'])).toMatchObject({
      author: { '@type': 'Person', name: 'Jane Doe', url: 'https://example.org/' },
    })
    expect(
      generateSoftwareApplicationSchema({ ...SITE, author: { name: 'Jane Doe' } }, ['Classic']),
    ).toMatchObject({ author: { '@type': 'Person', name: 'Jane Doe' } })
  })
})
