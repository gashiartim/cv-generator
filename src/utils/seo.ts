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

export function generateSEO({
  title,
  description,
  keywords,
  image,
  url,
  type = 'website',
  author = 'artimgashi.dev',
  publishedAt,
  modifiedAt,
  robots = 'index, follow',
  canonical,
}: SEOOptions) {
  const siteName = 'CraftCV'
  const siteUrl = 'https://craftcv.artimgashi.dev' // Update with your actual domain
  const defaultImage = `${siteUrl}/og-image.jpg`
  const ogImage = image || defaultImage
  const ogUrl = url ? `${siteUrl}${url}` : siteUrl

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
    { property: 'og:site_name', content: siteName },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: ogUrl },
    { property: 'og:image', content: ogImage },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: `${title} - ${siteName}` },
    { property: 'og:locale', content: 'en_US' },
    
    // Twitter Card
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: '@artimgashi_dev' },
    { name: 'twitter:creator', content: '@artimgashi_dev' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: ogImage },
    
    // Article specific (if applicable)
    ...(publishedAt && type === 'article' ? [
      { property: 'article:published_time', content: publishedAt },
    ] : []),
    ...(modifiedAt && type === 'article' ? [
      { property: 'article:modified_time', content: modifiedAt },
    ] : []),
    ...(author && type === 'article' ? [
      { property: 'article:author', content: author },
    ] : []),
  ].filter((tag): tag is NonNullable<typeof tag> => {
    if (!tag) return false
    if ('content' in tag && !tag.content) return false
    return true
  })

  return meta
}

// Pre-defined SEO configurations for routes
export const seoPresets = {
  home: {
    title: 'CraftCV — Free Professional CV Generator | Create Your Resume in Minutes',
    description: 'Build a stunning professional CV in minutes with our free online resume builder. Choose from 7 beautiful templates, customize with our guided builder, and download your polished PDF instantly. No signup required.',
    keywords: 'free cv generator, resume builder, online cv maker, professional resume template, pdf cv creator, free resume download, cv builder, create cv online, modern resume templates',
    type: 'website' as const,
  },
  builder: {
    title: 'Build Your CV — Step-by-Step Resume Builder | CraftCV',
    description: 'Create your professional CV with our intuitive 6-step builder. Fill in your personal info, work experience, education, skills, and certifications. See live preview and download your PDF.',
    keywords: 'resume builder, cv builder, create resume, build cv online, professional cv builder, resume creator',
    type: 'product' as const,
  },
  preview: {
    title: 'Preview & Download Your CV | Free PDF Resume Generator | CraftCV',
    description: 'Preview your CV with 7 professional templates and download your polished PDF instantly. Switch between Modern, Classic, Executive, Technical, Creative, and Academic templates.',
    keywords: 'cv preview, resume template, download cv pdf, professional cv template, resume preview',
    type: 'product' as const,
  },
}

// JSON-LD Structured Data Generators
export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'CraftCV',
    url: 'https://craftcv.artimgashi.dev',
    description: 'Free professional CV generator - create stunning resumes in minutes',
    author: {
      '@type': 'Person',
      name: 'Artim Gashi',
      url: 'https://www.artimgashi.dev',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://craftcv.artimgashi.dev?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  }
}

export function generateSoftwareApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'CraftCV',
    applicationCategory: 'BusinessApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '1000',
    },
    featureList: [
      '7 Professional Templates',
      '6-Step Guided Builder',
      'Live Preview',
      'PDF Download',
      'No Signup Required',
      'Privacy-First (Client-Side Only)',
    ],
    operatingSystem: 'Any (Web-based)',
    author: {
      '@type': 'Person',
      name: 'Artim Gashi',
      url: 'https://www.artimgashi.dev',
    },
  }
}

export function generateHowToSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Create a Professional CV with CraftCV',
    description: 'Step-by-step guide to building your professional CV using CraftCV',
    totalTime: 'PT10M',
    estimatedCost: {
      '@type': 'MonetaryAmount',
      currency: 'USD',
      value: '0',
    },
    step: [
      {
        '@type': 'HowToStep',
        name: 'Enter Personal Information',
        text: 'Fill in your name, professional title, email, phone, location, and links.',
        url: 'https://craftcv.artimgashi.dev/builder/personal',
      },
      {
        '@type': 'HowToStep',
        name: 'Write Your Professional Summary',
        text: 'Add a compelling summary highlighting your strengths and career goals.',
        url: 'https://craftcv.artimgashi.dev/builder/summary',
      },
      {
        '@type': 'HowToStep',
        name: 'Add Work Experience',
        text: 'List your roles with achievements and responsibilities.',
        url: 'https://craftcv.artimgashi.dev/builder/experience',
      },
      {
        '@type': 'HowToStep',
        name: 'Add Education',
        text: 'Include your educational background with degrees and honors.',
        url: 'https://craftcv.artimgashi.dev/builder/education',
      },
      {
        '@type': 'HowToStep',
        name: 'Add Skills',
        text: 'Categorize your technical, soft, and language skills.',
        url: 'https://craftcv.artimgashi.dev/builder/skills',
      },
      {
        '@type': 'HowToStep',
        name: 'Preview & Download',
        text: 'Choose a template and download your professional CV as PDF.',
        url: 'https://craftcv.artimgashi.dev/preview',
      },
    ],
  }
}

export function generateFAQSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Is CraftCV completely free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! CraftCV is 100% free to use. There are no hidden fees, no watermarks, and no subscription required. You can create and download unlimited professional CVs.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need to create an account?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No signup or account creation is required. CraftCV works entirely in your browser - your data stays on your device and is never sent to our servers.',
        },
      },
      {
        '@type': 'Question',
        name: 'What templates are available?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'We offer 7 professional templates: Modern, Classic, Minimal, Executive, Technical, Creative, and Academic. Each template is designed for different industries and career levels.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is my data private?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Absolutely! CraftCV is built with privacy-first principles. All your data is stored locally in your browser. Nothing is uploaded to our servers, ensuring complete privacy and security.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I download my CV as PDF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Once you finish building your CV, you can preview it with different templates and download it as a polished, print-ready PDF with just one click.',
        },
      },
    ],
  }
}

// Helper to inject JSON-LD script
export function jsonLdScript(data: object) {
  return `<script type="application/ld+json">${JSON.stringify(data, null, 2)}</script>`
}
