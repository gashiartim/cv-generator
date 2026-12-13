/**
 * The text of `robots.txt` and `sitemap.xml` for the site address of an
 * instance. Pure: the Vite plugin (`vite-plugins/site-files.ts`) serves them
 * in dev and writes them into the client build.
 */

/** Allows all crawlers and names the sitemap of the instance. */
export function robotsTxt(siteUrl: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    '# Only the landing page is public content. The CV list and the editor show',
    '# data from the browser of the user and send "noindex".',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n')
}

/** The sitemap lists the landing page only, the one prerendered page. */
export function sitemapXml(siteUrl: string): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${escapeXml(`${siteUrl}/`)}</loc>`,
    '  </url>',
    '</urlset>',
    '',
  ].join('\n')
}

export type SiteFile = { body: string; contentType: string }

/** The files by their file name at the site root. */
export type SiteFiles = ReadonlyMap<string, SiteFile>

export function siteFiles(siteUrl: string): SiteFiles {
  return new Map([
    ['robots.txt', { body: robotsTxt(siteUrl), contentType: 'text/plain; charset=utf-8' }],
    ['sitemap.xml', { body: sitemapXml(siteUrl), contentType: 'application/xml; charset=utf-8' }],
  ])
}

/** The file of a request URL (`/robots.txt`, also with a query), or null for any other path. */
export function findSiteFile(files: SiteFiles, requestUrl: string | undefined): SiteFile | null {
  const path = requestUrl?.split('?')[0] ?? ''
  return path.startsWith('/') ? (files.get(path.slice(1)) ?? null) : null
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}
