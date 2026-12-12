import { describe, expect, it } from 'vitest'
import { createBullet, createCV, createSection, monthYear, PRESENT, richTextFromPlain, setTemplate, type CV, type Section } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createNodeRenderer } from '~/render/testing/node-renderer'
import { flatText, readPdf } from '~/render/testing/read-pdf'
import { templates } from '~/render/templates/registry'

/**
 * What the user types in the editor forms of Education, Projects,
 * Certifications and Publications shows in the PDF: each text field has its
 * own token, so a field that the PDF leaves out fails here.
 */
const newId = sequentialIds('field')
const bullet = (text: string) => createBullet(newId, richTextFromPlain(text))

const education = {
  ...createSection('education', newId),
  content: {
    entries: [
      {
        id: newId(),
        degree: 'DegreeToken',
        field: 'FieldToken',
        school: 'SchoolToken',
        location: 'EduPlaceToken',
        startDate: monthYear(2015, 9),
        endDate: monthYear(2019, 6),
        grade: 'GradeToken',
        paragraph: richTextFromPlain('EduParagraphToken'),
        bullets: [bullet('EduBulletToken')],
      },
    ],
  },
} satisfies Section

const projects = {
  ...createSection('projects', newId),
  content: {
    entries: [
      {
        id: newId(),
        name: 'ProjectNameToken',
        role: 'ProjectRoleToken',
        url: 'example.com/project-link-token',
        startDate: monthYear(2024, null),
        endDate: PRESENT,
        paragraph: richTextFromPlain('ProjectParagraphToken'),
        bullets: [bullet('ProjectBulletToken')],
      },
    ],
  },
} satisfies Section

const certifications = {
  ...createSection('certifications', newId),
  content: {
    entries: [
      {
        id: newId(),
        name: 'CertNameToken',
        issuer: 'CertIssuerToken',
        date: monthYear(2023, 5),
        credentialId: 'CertCredentialToken',
        url: 'example.com/cert-link-token',
      },
    ],
  },
} satisfies Section

/** One entry has a DOI and a link, one has only a link. */
const publications = {
  ...createSection('publications', newId),
  content: {
    entries: [
      {
        id: newId(),
        title: 'PubTitleToken',
        authors: 'PubAuthorsToken',
        venue: 'PubVenueToken',
        date: monthYear(2022, 11),
        doi: '10.1000/pub-doi-token',
        url: 'example.com/pub-ignored-link',
      },
      {
        id: newId(),
        title: 'PubOnlyLinkTitle',
        authors: '',
        venue: '',
        date: null,
        doi: '',
        url: 'example.com/pub-only-link-token',
      },
    ],
  },
} satisfies Section

const cv: CV = {
  ...createCV({ now: '2026-01-01T00:00:00.000Z', locale: 'en-GB', newId }),
  sections: [education, projects, certifications, publications],
}

const EXPECTED_TEXT = [
  'DegreeToken, FieldToken',
  'SchoolToken',
  'EduPlaceToken',
  'Sep 2015 – Jun 2019',
  'GradeToken',
  'EduParagraphToken',
  'EduBulletToken',
  'ProjectNameToken',
  'ProjectRoleToken',
  'example.com/project-link-token',
  '2024 – Present',
  'ProjectParagraphToken',
  'ProjectBulletToken',
  'CertNameToken',
  'CertIssuerToken',
  'May 2023',
  'Credential ID: CertCredentialToken',
  'example.com/cert-link-token',
  'PubTitleToken',
  'PubVenueToken',
  'Nov 2022',
  'DOI: 10.1000/pub-doi-token',
  'PubAuthorsToken',
  'PubOnlyLinkTitle',
  'example.com/pub-only-link-token',
]

describe.each(templates)('the $name template', (template) => {
  const render = () => createNodeRenderer().render(setTemplate(cv, template.id)).then(readPdf)

  it('shows each field of Education, Projects, Certifications and Publications', async () => {
    const text = flatText(await render()).replace(/\s+/g, ' ')
    expect(EXPECTED_TEXT.filter((part) => !text.includes(part))).toEqual([])
  }, 30_000)

  it('links the project, certification and publication, and the DOI before the link', async () => {
    const { links } = await render()
    expect(links).toEqual(
      expect.arrayContaining([
        'https://example.com/project-link-token',
        'https://example.com/cert-link-token',
        'https://doi.org/10.1000/pub-doi-token',
        'https://example.com/pub-only-link-token',
      ]),
    )
    expect(links).not.toContain('https://example.com/pub-ignored-link')
  }, 30_000)
})
