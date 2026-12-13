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

/** The files by their path at the site root. */
export function siteFiles(siteUrl: string): Record<'robots.txt' | 'sitemap.xml', string> {
  return { 'robots.txt': robotsTxt(siteUrl), 'sitemap.xml': sitemapXml(siteUrl) }
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}
