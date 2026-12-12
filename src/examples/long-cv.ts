import { createBullet, monthYear, richTextFromPlain, type CV, type EntryOf, type IdFactory } from '~/cv'
import { createExampleCV, type ExampleOptions } from '~/examples/example-cv'

export type LongCVOptions = ExampleOptions & {
  /** The number of Experience entries. */
  jobCount?: number
}

function longJob(newId: IdFactory, index: number): EntryOf<'experience'> {
  const year = 2024 - index
  return {
    id: newId(),
    role: `Engineer ${index + 1}`,
    company: `Company ${index + 1}`,
    location: 'Remote',
    startDate: monthYear(year - 1, 1),
    endDate: monthYear(year, 1),
    paragraph: richTextFromPlain(
      `Job ${index + 1} paragraph. Worked on a product with many users, in a team of engineers and designers.`,
    ),
    bullets: [1, 2, 3, 4].map((bullet) =>
      createBullet(
        newId,
        richTextFromPlain(`Job ${index + 1} bullet ${bullet}: delivered a feature that made the product faster and easier to use.`),
      ),
    ),
  }
}

/** The example CV with many Experience entries: it fills more than one page. */
export function createLongCV({ jobCount = 14, ...options }: LongCVOptions): CV {
  const cv = createExampleCV(options)
  return {
    ...cv,
    sections: cv.sections.map((section) =>
      section.type === 'experience'
        ? {
            ...section,
            content: {
              entries: [
                ...section.content.entries,
                ...Array.from({ length: jobCount }, (_, index) => longJob(options.newId, index)),
              ],
            },
          }
        : section,
    ),
  }
}
