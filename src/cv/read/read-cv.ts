import type { ContactDetails, Link, Photo } from '~/cv/model/contact-details'
import { CURRENT_SCHEMA_VERSION, DEFAULT_CV_NAME, type CV } from '~/cv/model/cv'
import { defaultPaperSize, PAPER_SIZES } from '~/cv/model/paper-size'
import {
  DEFAULT_STYLE_OPTIONS,
  DEFAULT_TEMPLATE_ID,
  DENSITIES,
  type StyleOptions,
} from '~/cv/model/style-options'
import {
  isRecord,
  readBoolean,
  readId,
  readList,
  readNullableString,
  readOneOf,
  readString,
} from '~/cv/read/guards'
import { getSectionDefinition, type Section } from '~/cv/sections/registry'

export type ReadContext = {
  /** ISO 8601 timestamp, used when stored timestamps are missing. */
  now: string
  locale?: string
}

function readNonEmptyString(value: unknown, fallback: string): string {
  const text = readString(value)
  return text === '' ? fallback : text
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i

function readAccentColor(value: unknown): string {
  return typeof value === 'string' && HEX_COLOR.test(value) ? value : DEFAULT_STYLE_OPTIONS.accentColor
}

function readStyleOptions(raw: unknown): StyleOptions {
  if (!isRecord(raw)) return { ...DEFAULT_STYLE_OPTIONS }
  return {
    accentColor: readAccentColor(raw.accentColor),
    fontPairId: readNonEmptyString(raw.fontPairId, DEFAULT_STYLE_OPTIONS.fontPairId),
    density: readOneOf(raw.density, DENSITIES, DEFAULT_STYLE_OPTIONS.density),
  }
}

function readLink(raw: unknown): Link | null {
  if (!isRecord(raw)) return null
  return { id: readId(raw.id), url: readString(raw.url), label: readString(raw.label) }
}

function readPhoto(raw: unknown): Photo | null {
  return isRecord(raw) && typeof raw.dataUrl === 'string' && raw.dataUrl !== ''
    ? { dataUrl: raw.dataUrl }
    : null
}

function readContactDetails(raw: unknown): ContactDetails {
  const record = isRecord(raw) ? raw : {}
  return {
    name: readString(record.name),
    professionalTitle: readString(record.professionalTitle),
    email: readString(record.email),
    phone: readString(record.phone),
    location: readString(record.location),
    links: readList(record.links, readLink),
    photo: readPhoto(record.photo),
    showPhoto: readBoolean(record.showPhoto, false),
  }
}

function readSection(raw: unknown): Section | null {
  if (!isRecord(raw)) return null
  const definition = getSectionDefinition(readString(raw.type))
  if (!definition) return null
  return {
    id: readId(raw.id),
    type: definition.type,
    title: readString(raw.title, definition.defaultTitle),
    visible: readBoolean(raw.visible, true),
    content: definition.readContent(raw.content),
  } as Section
}

/**
 * Reads a CV of the current schema version from data of unknown shape.
 * Missing or bad fields get default values; sections of an unknown type and
 * entries that are not objects are dropped. Returns null when the data is not
 * an object. Never throws.
 */
export function readCV(raw: unknown, context: ReadContext): CV | null {
  if (!isRecord(raw)) return null
  const createdAt = readNonEmptyString(raw.createdAt, context.now)
  return {
    id: readId(raw.id),
    name: readString(raw.name, DEFAULT_CV_NAME),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    createdAt,
    updatedAt: readNonEmptyString(raw.updatedAt, createdAt),
    lastBackupAt: readNullableString(raw.lastBackupAt),
    templateId: readNonEmptyString(raw.templateId, DEFAULT_TEMPLATE_ID),
    styleOptions: readStyleOptions(raw.styleOptions),
    paperSize: readOneOf(raw.paperSize, PAPER_SIZES, defaultPaperSize(context.locale)),
    contactDetails: readContactDetails(raw.contactDetails),
    sections: readList(raw.sections, readSection),
  }
}
