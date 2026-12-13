import type { Bullet } from '~/cv/model/bullet'
import { isValidMonth, isValidYear, monthYear, PRESENT, type CVDate, type EndDate } from '~/cv/model/cv-date'
import type { IdFactory } from '~/cv/model/id'
import { normalizeRichText, type RichText, type TextSpan } from '~/cv/model/rich-text'
import { isRecord, readId, readList } from '~/cv/read/guards'
import { isSafeLinkUrl } from '~/cv/read/safe-url'

/**
 * Readers for the parts of a CV of the current schema version. They accept
 * only the current shape: old data goes through the migration chain first.
 */

function readSpan(raw: unknown): TextSpan | null {
  if (!isRecord(raw) || typeof raw.text !== 'string') return null
  const span: TextSpan = { text: raw.text }
  if (raw.bold === true) span.bold = true
  if (raw.italic === true) span.italic = true
  if (typeof raw.href === 'string' && raw.href !== '' && isSafeLinkUrl(raw.href)) span.href = raw.href
  return span
}

/** A link URL of an entry (project, certificate, publication): kept only when it is safe (`isSafeLinkUrl`), else empty. */
export function readLinkUrl(value: unknown): string {
  return typeof value === 'string' && isSafeLinkUrl(value) ? value : ''
}

export function readRichText(value: unknown): RichText {
  return normalizeRichText(readList(value, readSpan))
}

export function readDate(value: unknown): CVDate | null {
  if (!isRecord(value)) return null
  if (value.kind === 'date' && isValidYear(value.year)) {
    return monthYear(value.year, isValidMonth(value.month) ? value.month : null)
  }
  if (value.kind === 'text' && typeof value.text === 'string' && value.text.trim() !== '') {
    return { kind: 'text', text: value.text }
  }
  return null
}

export function readEndDate(value: unknown): EndDate | null {
  if (isRecord(value) && value.kind === 'present') return PRESENT
  return readDate(value)
}

export function readBullets(value: unknown, newId: IdFactory): Bullet[] {
  return readList(value, (raw) => (isRecord(raw) ? { id: readId(raw.id, newId), text: readRichText(raw.text) } : null))
}
