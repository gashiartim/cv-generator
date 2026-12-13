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

/** The text of one band: a heading and its paragraphs. */
export type BandCopy = { title: string; paragraphs: readonly string[] }

export type LandingCopy = {
  preview: BandCopy
  templates: BandCopy
  cvs: BandCopy
  hints: BandCopy
  /** The sentence of the closing call. */
  closing: string
}

/**
 * What the product does, in the words of GLOSSARY.md. Each sentence must be
 * true of the app as it is: no feature that is not built or promised by the
 * spec. The template names come from the preview list, so a new template
 * shows with no text change.
 */
export function landingCopy(previews: readonly Pick<TemplatePreview, 'name' | 'showsPhoto'>[]): LandingCopy {
  const count = previews.length === 1 ? 'One template' : `${numberWord(previews.length)} templates`
  const withPhoto = previews.filter((preview) => preview.showsPhoto)
  return {
    preview: {
      title: 'See each page while you type',
      paragraphs: [
        'Contact details and all sections are on one screen, with no forced order and no required fields. The Preview beside the form draws the pages of your PDF and shows the page count. What you see is the file you download. On a phone, Edit and Preview are tabs.',
        'Summary, Experience, Education, Skills, Projects, Languages, Certifications, Publications and custom sections. Show, hide, reorder and rename each section. If you delete something by mistake, Undo brings it back.',
      ],
    },
    templates: {
      title: 'Change the look, keep the content',
      paragraphs: [
        `${count}: ${templateNames(previews)}. Each one gives real, selectable text in the correct reading order, with standard section titles. No text in images and no tables for layout, so the CV is ATS-safe.`,
        `Set the accent colour, the font pair and the density. Select A4 or US Letter. Change the template at any time: the content stays the same.${photoSentence(withPhoto)}`,
      ],
    },
    cvs: {
      title: 'Your CV stays in this browser.',
      paragraphs: [
        'Keep one CV for each job application. Your CV list shows a thumbnail of each CV, and you can rename, duplicate or delete a CV. Export a CV as a backup file to keep a copy outside the browser, and import it to restore the CV or to move it to a different browser.',
      ],
    },
    hints: {
      title: 'Hints, not errors',
      paragraphs: [
        'Hints show weak points, for example a missing summary or a bullet that is too long. A hint never blocks editing or the download, and it gives no score. Each hint has a link to the place it is about.',
      ],
    },
    closing: 'Download the PDF in one click, as many times as you like. The file name comes from your name. No watermark and no sign-up.',
  }
}
