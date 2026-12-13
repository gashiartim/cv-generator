import type { RichText } from '~/cv/model/rich-text'
import { field } from '~/cv/read/guards'
import { readRichText } from '~/cv/read/read-parts'
import type { SectionDefinition } from '~/cv/sections/section-definition'

export type SummaryContent = { text: RichText }

export const summarySection: SectionDefinition<'summary', SummaryContent> = {
  type: 'summary',
  defaultTitle: 'Summary',
  createContent: () => ({ text: [] }),
  readContent: (raw) => ({ text: readRichText(field(raw, 'text')) }),
}
