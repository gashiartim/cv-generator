import { normalizeRichText, type RichText, type TextSpan } from '~/cv'

type Format = Omit<TextSpan, 'text'>

const BLOCK_TAGS = new Set(['DIV', 'P', 'LI'])

/** A web address (http, https), an email link (mailto) or an address with no scheme ("jane.dev"). */
export function isAllowedLinkUrl(url: string): boolean {
  const trimmed = url.trim()
  if (trimmed === '' || /\s/.test(trimmed)) return false
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(trimmed)?.[1]?.toLowerCase()
  return scheme === undefined || scheme === 'http' || scheme === 'https' || scheme === 'mailto'
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function spanToHtml(span: TextSpan): string {
  let html = escapeHtml(span.text).replace(/\n/g, '<br>')
  if (span.italic) html = `<em>${html}</em>`
  if (span.bold) html = `<strong>${html}</strong>`
  if (span.href) html = `<a href="${escapeHtml(span.href)}">${html}</a>`
  return html
}

/** The HTML of the rich text for the editable field. All text is escaped. */
export function richTextToHtml(richText: RichText): string {
  return richText.map(spanToHtml).join('')
}

function formatOf(element: HTMLElement, inherited: Format): Format {
  const format: Format = { ...inherited }
  const tag = element.tagName
  const weight = element.style?.fontWeight ?? ''
  if (tag === 'B' || tag === 'STRONG' || weight === 'bold' || Number(weight) >= 600) format.bold = true
  if (tag === 'I' || tag === 'EM' || element.style?.fontStyle === 'italic') format.italic = true
  if (tag === 'A') {
    const href = element.getAttribute('href') ?? ''
    if (isAllowedLinkUrl(href)) format.href = href.trim()
    else delete format.href
  }
  return format
}

function collect(node: Node, format: Format, spans: TextSpan[]): void {
  if (node.nodeType === Node.TEXT_NODE) {
    spans.push({ ...format, text: (node.textContent ?? '').replace(/ /g, ' ') })
    return
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return
  const element = node as HTMLElement
  if (element.tagName === 'BR') {
    spans.push({ text: '\n' })
    return
  }
  const isBlock = BLOCK_TAGS.has(element.tagName)
  if (isBlock && spans.length > 0 && !spans.at(-1)?.text.endsWith('\n')) spans.push({ text: '\n' })
  const childFormat = formatOf(element, format)
  for (const child of Array.from(element.childNodes)) collect(child, childFormat, spans)
}

/**
 * Reads the content of the editable field into rich text: bold, italic,
 * links and line breaks. Other markup (for example pasted styles) is dropped.
 * With `multiline: false`, line breaks become spaces.
 */
export function richTextFromDom(root: Node, { multiline }: { multiline: boolean }): RichText {
  const spans: TextSpan[] = []
  for (const child of Array.from(root.childNodes)) collect(child, {}, spans)
  const text = normalizeRichText(
    spans.map((span) => ({ ...span, text: multiline ? span.text : span.text.replace(/\n/g, ' ') })),
  )
  return trimTrailingLineBreaks(text)
}

/** Browsers add a line break at the end of an editable field; it is not content. */
function trimTrailingLineBreaks(richText: RichText): RichText {
  const last = richText.at(-1)
  if (!last || !last.text.endsWith('\n')) return richText
  const text = last.text.replace(/\n+$/, '')
  const rest = richText.slice(0, -1)
  return text === '' ? trimTrailingLineBreaks(rest) : [...rest, { ...last, text }]
}

export function sameRichText(a: RichText, b: RichText): boolean {
  return JSON.stringify(normalizeRichText(a)) === JSON.stringify(normalizeRichText(b))
}
