import type { InstanceSettings } from '~/utils/instance-settings'

export interface SEOOptions {
  title: string
  description?: string
  keywords?: string
  image?: string
  url?: string
  type?: 'website' | 'article' | 'product'
  author?: string
  publishedAt?: string
  modifiedAt?: string
  robots?: string
  canonical?: string
}

export const SITE_NAME = 'CraftCV'

/** The settings of the instance that the SEO tags use. The route passes them in (`~/utils/instance`). */
export type SEOSite = Pick<InstanceSettings, 'siteUrl' | 'author'>

/** The absolute address of a path (`/…`) of the instance. */
export function siteAddress(site: Pick<InstanceSettings, 'siteUrl'>, path: string): string {
  return `${site.siteUrl}${path}`
}

/** The tags of one page. An author tag only when the instance has an author (or the page gives one). */
export function generateSEO(
  site: SEOSite,
  {
    title,
    description,
    keywords,
    image,
    url,
    type = 'website',
    author = site.author?.name,
    publishedAt,
    modifiedAt,
    robots = 'index, follow',
    canonical,
  }: SEOOptions,
) {
  const ogUrl = siteAddress(site, url ?? '/')
  const ogImage = image ? siteAddress(site, image) : undefined

  const meta = [
    // Basic
    { title },
    { name: 'description', content: description },
    { name: 'keywords', content: keywords },
    { name: 'author', content: author },
    { name: 'robots', content: robots },

    // Canonical
    ...(canonical ? [{ rel: 'canonical', href: canonical }] : []),

    // Open Graph
    { property: 'og:type', content: type },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: ogUrl },
    { property: 'og:image', content: ogImage },
    { property: 'og:image:alt', content: ogImage ? `${title} - ${SITE_NAME}` : undefined },
    { property: 'og:locale', content: 'en_GB' },

    // Twitter Card
    { name: 'twitter:card', content: ogImage ? 'summary_large_image' : 'summary' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: ogImage },

    // Article specific (if applicable)
    ...(publishedAt && type === 'article' ? [{ property: 'article:published_time', content: publishedAt }] : []),
    ...(modifiedAt && type === 'article' ? [{ property: 'article:modified_time', content: modifiedAt }] : []),
    ...(author && type === 'article' ? [{ property: 'article:author', content: author }] : []),
  ].filter((tag): tag is NonNullable<typeof tag> => {
    if (!tag) return false
    if ('content' in tag && !tag.content) return false
    return true
  })

  return meta
}

// Pre-defined SEO configurations for routes. The text describes the product as it is (GLOSSARY.md terms).
export const seoPresets = {
  home: {
    title: 'CraftCV — a free CV editor with a true PDF preview, in your browser',
    description:
      'Write your CV next to the real PDF pages. ATS-safe templates, style options, hints and backup files. Free, no account, and your CV stays in your browser: nothing is uploaded.',
    keywords: 'free cv editor, cv builder, cv pdf, ats-safe cv template, private cv builder, no sign-up cv',
    type: 'website' as const,
    image: '/landing/modern.webp',
  },
  editor: {
    title: 'Editor | CraftCV',
    description: 'Edit your CV next to a live preview of the PDF. Each change is saved in your browser. Download the PDF in one click.',
    keywords: 'cv editor, cv builder, cv pdf',
    type: 'website' as const,
  },
  cvList: {
    title: 'Your CVs | CraftCV',
    description: 'All the CVs that you keep in this browser. Open, rename, duplicate or delete a CV, or start a new one.',
    keywords: 'cv list, my cvs, cv builder',
    type: 'website' as const,
    robots: 'noindex',
  },
  newCV: {
    title: 'Start a new CV | CraftCV',
    description: 'Start a new CV from a blank CV, an example CV or a backup file. No account. The CV stays in your browser.',
    keywords: 'new cv, create cv online, cv example, free cv builder',
    type: 'website' as const,
    robots: 'noindex',
  },
}

// JSON-LD structured data of the landing page. Only facts: no ratings, no counts.
export function generateWebsiteSchema(site: Pick<InstanceSettings, 'siteUrl'>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: siteAddress(site, '/'),
    description: seoPresets.home.description,
  }
}

/** The author field only when the instance has an author; its url only when it has one. */
export function generateSoftwareApplicationSchema(site: SEOSite, templateNames: readonly string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: siteAddress(site, '/'),
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (web browser)',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
      'Many CVs, each with its own CV name',
      'One editor with a Preview that shows the real PDF pages',
      `ATS-safe templates: ${templateNames.join(', ')}`,
      'Style options: accent colour, font pair, density; A4 or US Letter',
      'Hints that never block editing or export',
      'Backup files (JSON) to export and import a CV',
      'No account; CV data stays in the browser',
    ],
    ...(site.author ? { author: { '@type': 'Person', ...site.author } } : {}),
  }
}

export function generateFAQSchema() {
  const answer = (name: string, text: string) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      answer('Is CraftCV free?', 'Yes. You can make as many CVs as you like and download each PDF with no cost and no watermark.'),
      answer('Do I need an account?', 'No. CraftCV has no accounts. You start a CV in one click.'),
      answer(
        'Where is my CV stored?',
        'In the storage of your browser, on your device. CraftCV has no server that stores CVs, and nothing you write is uploaded. Export a backup file to keep a copy or to move a CV to a different browser.',
      ),
      answer(
        'Is the PDF the same as the preview?',
        'Yes. The Preview draws the pages of the PDF that you download, so what you see is the file you get.',
      ),
      answer(
        'Are the templates ATS-safe?',
        'Yes. Each template gives real, selectable text in the correct reading order, with standard section titles, no text in images and no tables for layout.',
      ),
    ],
  }
}
