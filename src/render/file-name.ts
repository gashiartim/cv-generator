import type { CV } from '~/cv'

const FALLBACK_BASE = 'CV'

/**
 * The PDF file name from the person's name: "Jane Doe" gives "Jane-Doe-CV.pdf".
 * Characters that file systems do not accept are removed. With no name: "CV.pdf".
 */
export function cvFileName(cv: Pick<CV, 'contactDetails'>): string {
  const base = cv.contactDetails.name
    .normalize('NFC')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
    .trim()
    .split(/\s+/)
    .filter((part) => part !== '')
    .join('-')
  return base === '' ? `${FALLBACK_BASE}.pdf` : `${base}-${FALLBACK_BASE}.pdf`
}
