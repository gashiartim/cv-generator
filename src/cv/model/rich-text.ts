/**
 * Text with inline format. The user does not write markup: the editor builds
 * spans, and the templates render each span with its format.
 */
export type TextSpan = {
  text: string
  bold?: true
  italic?: true
  href?: string
}

export type RichText = TextSpan[]

export function richTextFromPlain(text: string): RichText {
  return text === '' ? [] : [{ text }]
}

export function toPlainText(richText: RichText): string {
  return richText.map((span) => span.text).join('')
}

export function isRichTextEmpty(richText: RichText): boolean {
  return toPlainText(richText).trim() === ''
}

function sameFormat(a: TextSpan, b: TextSpan): boolean {
  return a.bold === b.bold && a.italic === b.italic && a.href === b.href
}

function cleanSpan(span: TextSpan): TextSpan {
  const clean: TextSpan = { text: span.text }
  if (span.bold) clean.bold = true
  if (span.italic) clean.italic = true
  if (span.href) clean.href = span.href
  return clean
}

/** Removes empty spans and joins neighbour spans that have the same format. */
export function normalizeRichText(richText: RichText): RichText {
  const result: RichText = []
  for (const span of richText) {
    if (span.text === '') continue
    const clean = cleanSpan(span)
    const previous = result.at(-1)
    if (previous && sameFormat(previous, clean)) {
      result[result.length - 1] = { ...previous, text: previous.text + clean.text }
    } else {
      result.push(clean)
    }
  }
  return result
}
