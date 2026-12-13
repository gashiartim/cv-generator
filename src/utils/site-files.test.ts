import { describe, expect, it } from 'vitest'
import { robotsTxt, siteFiles, sitemapXml } from '~/utils/site-files'

const SITE = 'https://cv.example.org'

describe('site files', () => {
  it('names the sitemap of the instance in robots.txt', () => {
    expect(robotsTxt(SITE)).toContain('Sitemap: https://cv.example.org/sitemap.xml\n')
    expect(robotsTxt(SITE)).toMatch(/^User-agent: \*\nAllow: \/\n/)
  })

  it('lists only the landing page in the sitemap', () => {
    const xml = sitemapXml(SITE)
    expect(xml.match(/<loc>/g)).toHaveLength(1)
    expect(xml).toContain('<loc>https://cv.example.org/</loc>')
  })

  it('gives both files by their path', () => {
    expect(Object.keys(siteFiles(SITE)).sort()).toEqual(['robots.txt', 'sitemap.xml'])
  })
})
