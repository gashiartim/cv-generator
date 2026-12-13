import { LANGUAGE_LEVEL_CEFR, LANGUAGE_LEVEL_LABELS, type EntryOf } from '~/cv'
import { hasText } from '~/render/sections/content-checks'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'

type LanguageEntry = EntryOf<'languages'>

/** "German (Fluent)" or, with the CEFR display, "German (C1)". */
function languageText(entry: LanguageEntry, showCefr: boolean): string {
  const level = showCefr ? LANGUAGE_LEVEL_CEFR[entry.level] : LANGUAGE_LEVEL_LABELS[entry.level]
  return `${entry.name.trim()} (${level})`
}

const isFilled = (entry: LanguageEntry) => hasText(entry.name)

function LanguagesBody({ content, parts: { InlineList } }: SectionBodyProps<'languages', 'InlineList'>) {
  const items = content.entries.filter(isFilled).map((entry) => languageText(entry, content.showCefr))
  return <InlineList items={items} />
}

export const languagesRenderer: SectionRenderer<'languages'> = {
  hasContent: (content) => content.entries.some(isFilled),
  Body: LanguagesBody,
}
