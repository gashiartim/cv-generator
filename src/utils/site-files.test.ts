import { describe, expect, it } from 'vitest'
import { findSiteFile, robotsTxt, siteFiles, sitemapXml } from '~/utils/site-files'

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

  it('gives both files by their name, with their content type', () => {
    const files = siteFiles(SITE)
    expect([...files.keys()].sort()).toEqual(['robots.txt', 'sitemap.xml'])
    expect(files.get('robots.txt')).toEqual({ body: robotsTxt(SITE), contentType: 'text/plain; charset=utf-8' })
    expect(files.get('sitemap.xml')).toEqual({ body: sitemapXml(SITE), contentType: 'application/xml; charset=utf-8' })
  })
})

describe('findSiteFile', () => {
  const files = siteFiles(SITE)

  it('finds a file by its path, also with a query', () => {
    expect(findSiteFile(files, '/robots.txt')?.body).toBe(robotsTxt(SITE))
    expect(findSiteFile(files, '/sitemap.xml?x=1')?.body).toBe(sitemapXml(SITE))
  })

  it.each([[undefined], [''], ['/'], ['robots.txt'], ['/robots.txt/'], ['/a/robots.txt'], ['/constructor'], ['/toString'], ['/__proto__']])(
    'finds nothing for %j',
    (url) => {
      expect(findSiteFile(files, url)).toBeNull()
    },
  )
})
