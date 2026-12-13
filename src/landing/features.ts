import type { TemplatePreview } from '~/landing/template-preview'
import { templateNames } from '~/landing/template-names'

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']

/** "Two", "Three"…; a number from 11 up stays in figures. */
function numberWord(value: number): string {
  return NUMBER_WORDS[value] ?? String(value)
}

/** The photo is optional and shows only in a template with a photo position. */
function photoSentence(templates: readonly Pick<TemplatePreview, 'name'>[]): string {
  if (templates.length === 0) return ''
  const names = templateNames(templates)
  return ` Add a photo if you want one: ${templates.length === 1 ? `only the ${names} template shows it` : `only the ${names} templates show it`}.`
}

export type Feature = { title: string; body: string }

/**
 * What the product does, in the words of GLOSSARY.md. Each line must be true
 * of the app as it is: no feature that is not built or promised by the spec.
 */
export function landingFeatures(previews: readonly Pick<TemplatePreview, 'name' | 'showsPhoto'>[]): Feature[] {
  const count = previews.length === 1 ? 'One template' : `${numberWord(previews.length)} templates`
  const withPhoto = previews.filter((preview) => preview.showsPhoto)
  return [
    {
      title: 'Many CVs',
      body: 'Keep one CV for each job application. Your CV list shows a thumbnail of each CV, and you can rename, duplicate or delete a CV.',
    },
    {
      title: 'One Editor, a true Preview',
      body: 'Contact details and all sections are on one screen, with no forced order and no required fields. The Preview shows each page and the page count. On a phone, Edit and Preview are tabs. If you delete something by mistake, Undo brings it back.',
    },
    {
      title: 'Sections that fit you',
      body: `Summary, Experience, Education, Skills, Projects, Languages, Certifications, Publications and custom sections. Show, hide, reorder and rename each section.${photoSentence(withPhoto)}`,
    },
    {
      title: 'ATS-safe templates',
      body: `${count}: ${templateNames(previews)}. Each one gives real, selectable text in the correct reading order, with standard section titles. No text in images and no tables for layout.`,
    },
    {
      title: 'Style options',
      body: 'Set the accent colour, the font pair and the density. Select A4 or US Letter. Change the template at any time: the content stays the same.',
    },
    {
      title: 'Hints, not errors',
      body: 'Hints show weak points, for example a missing summary or a bullet that is too long. A hint never blocks editing or the download.',
    },
    {
      title: 'Backup files',
      body: 'Export a CV as a backup file to keep a copy outside the browser, and import it to restore the CV or to move it to a different browser.',
    },
    {
      title: 'Free, with no account',
      body: 'Download the PDF in one click, as many times as you like. The file name comes from your name. No watermark and no sign-up.',
    },
  ]
}
