import { createBullet, type Bullet } from '~/cv/model/bullet'
import {
  isValidMonth,
  isValidYear,
  monthYear,
  parseLegacyDate,
  parseLegacyEndDate,
  PRESENT,
  type CVDate,
  type EndDate,
} from '~/cv/model/cv-date'
import { normalizeRichText, richTextFromPlain, type RichText, type TextSpan } from '~/cv/model/rich-text'
import { isRecord, readId, readList } from '~/cv/read/guards'

function readSpan(raw: unknown): TextSpan | null {
  if (!isRecord(raw) || typeof raw.text !== 'string') return null
  const span: TextSpan = { text: raw.text }
  if (raw.bold === true) span.bold = true
  if (raw.italic === true) span.italic = true
  if (typeof raw.href === 'string' && raw.href !== '') span.href = raw.href
  return span
}

/** Accepts rich text or a plain string. */
export function readRichText(value: unknown): RichText {
  if (typeof value === 'string') return richTextFromPlain(value)
  return normalizeRichText(readList(value, readSpan))
}

/** Accepts a stored date or a free-text date. */
export function readDate(value: unknown): CVDate | null {
  if (typeof value === 'string') return parseLegacyDate(value)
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
  if (typeof value === 'string') return parseLegacyEndDate(value)
  if (isRecord(value) && value.kind === 'present') return PRESENT
  return readDate(value)
}

function readBullet(raw: unknown): Bullet | null {
  if (typeof raw === 'string') return createBullet(richTextFromPlain(raw))
  if (!isRecord(raw)) return null
  return { id: readId(raw.id), text: readRichText(raw.text) }
}

export function readBullets(value: unknown): Bullet[] {
  return readList(value, readBullet)
}
