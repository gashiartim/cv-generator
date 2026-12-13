import { isRichTextEmpty } from '~/cv'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'

function SummaryBody({ content, parts: { Paragraph } }: SectionBodyProps<'summary', 'Paragraph'>) {
  return <Paragraph text={content.text} />
}

export const summaryRenderer: SectionRenderer<'summary'> = {
  hasContent: (content) => !isRichTextEmpty(content.text),
  Body: SummaryBody,
}
