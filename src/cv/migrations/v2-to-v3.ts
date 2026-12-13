import { parseLegacyDate, parseLegacyEndDate } from '~/cv/migrations/legacy-date'
import type { Migration, MigrationContext } from '~/cv/migrations/migration'
import type {
  V3Bullet,
  V3CertificationEntry,
  V3CV,
  V3EducationEntry,
  V3ExperienceEntry,
  V3PublicationEntry,
  V3RichText,
  V3Section,
  V3SkillGroup,
} from '~/cv/migrations/v3-shape'
import { isRecord, readBoolean, readList, readString, type UnknownRecord } from '~/cv/read/guards'

/**
 * Old `localStorage` data, version 2 (one CV, fixed sections, free-text dates)
 * to the CV of version 3. No content is lost: free-text dates that cannot be
 * parsed are kept as text, and fields with no new place go to the entry
 * paragraph. Entries with no content at all (the empty placeholders of the old
 * builder) are dropped.
 *
 * This step is a frozen snapshot of version 3: it writes `V3CV` with its own
 * values and does not use the current model, so a later change of the model
 * does not change it.
 */

type NewId = MigrationContext['newId']

const V3_DEFAULTS = {
  name: 'My CV',
  styleOptions: { accentColor: '#2563eb', fontPairId: 'default', density: 'normal' },
  titles: {
    summary: 'Summary',
    experience: 'Experience',
    education: 'Education',
    skills: 'Skills',
    certifications: 'Certifications',
    publications: 'Publications',
  },
} as const

/** The old skill categories, in display order, with the skill group name for each. */
const LEGACY_SKILL_GROUPS = [
  { category: 'technical', name: 'Technical skills' },
  { category: 'soft', name: 'Soft skills' },
  { category: 'languages', name: 'Languages' },
  { category: 'tools', name: 'Tools' },
  { category: 'other', name: 'Other' },
] as const

const LETTER_REGIONS = ['US', 'CA']

function paperSizeFor(locale: string | undefined): V3CV['paperSize'] {
  if (!locale) return 'a4'
  try {
    const region = new Intl.Locale(locale).maximize().region
    return region !== undefined && LETTER_REGIONS.includes(region) ? 'letter' : 'a4'
  } catch {
    return 'a4'
  }
}

function hasContent(...values: string[]): boolean {
  return values.some((value) => value.trim() !== '')
}

function text(record: UnknownRecord, key: string): string {
  return readString(record[key])
}

function richText(value: string): V3RichText {
  return value === '' ? [] : [{ text: value }]
}

function oldId(raw: UnknownRecord, newId: NewId): string {
  return typeof raw.id === 'string' && raw.id !== '' ? raw.id : newId()
}

function readBullets(raw: unknown, newId: NewId): V3Bullet[] {
  return readList(raw, (item) => {
    const value = readString(item)
    return hasContent(value) ? { id: newId(), text: richText(value) } : null
  })
}

function readContactDetails(raw: unknown, newId: NewId): V3CV['contactDetails'] {
  const personal = isRecord(raw) ? raw : {}
  return {
    name: text(personal, 'name'),
    professionalTitle: text(personal, 'title'),
    email: text(personal, 'email'),
    phone: text(personal, 'phone'),
    location: text(personal, 'location'),
    links: [text(personal, 'linkedin'), text(personal, 'website')]
      .filter((url) => hasContent(url))
      .map((url) => ({ id: newId(), url, label: '' })),
    photo: null,
    showPhoto: false,
  }
}

function readExperience(raw: unknown, newId: NewId): V3ExperienceEntry | null {
  if (!isRecord(raw)) return null
  const bullets = readBullets(raw.bullets, newId)
  const fields = [text(raw, 'role'), text(raw, 'company'), text(raw, 'startDate'), text(raw, 'endDate')]
  if (!hasContent(...fields) && bullets.length === 0) return null
  return {
    id: oldId(raw, newId),
    role: text(raw, 'role'),
    company: text(raw, 'company'),
    location: '',
    startDate: parseLegacyDate(text(raw, 'startDate')),
    endDate: readBoolean(raw.isCurrent, false) ? { kind: 'present' } : parseLegacyEndDate(text(raw, 'endDate')),
    paragraph: [],
    bullets,
  }
}

function readEducation(raw: unknown, newId: NewId): V3EducationEntry | null {
  if (!isRecord(raw)) return null
  const keys = ['school', 'degree', 'field', 'startDate', 'endDate', 'gpa', 'honors']
  if (!hasContent(...keys.map((key) => text(raw, key)))) return null
  return {
    id: oldId(raw, newId),
    degree: text(raw, 'degree'),
    field: text(raw, 'field'),
    school: text(raw, 'school'),
    location: '',
    startDate: parseLegacyDate(text(raw, 'startDate')),
    endDate: parseLegacyEndDate(text(raw, 'endDate')),
    grade: text(raw, 'gpa'),
    paragraph: richText(text(raw, 'honors')),
    bullets: [],
  }
}

function readCertification(raw: unknown, newId: NewId): V3CertificationEntry | null {
  if (!isRecord(raw)) return null
  const keys = ['name', 'issuer', 'date', 'credentialId', 'url']
  if (!hasContent(...keys.map((key) => text(raw, key)))) return null
  return {
    id: oldId(raw, newId),
    name: text(raw, 'name'),
    issuer: text(raw, 'issuer'),
    date: parseLegacyDate(text(raw, 'date')),
    credentialId: text(raw, 'credentialId'),
    url: text(raw, 'url'),
  }
}

function readPublication(raw: unknown, newId: NewId): V3PublicationEntry | null {
  if (!isRecord(raw)) return null
  const keys = ['title', 'journal', 'date', 'authors', 'doi']
  if (!hasContent(...keys.map((key) => text(raw, key)))) return null
  return {
    id: oldId(raw, newId),
    title: text(raw, 'title'),
    authors: text(raw, 'authors'),
    venue: text(raw, 'journal'),
    date: parseLegacyDate(text(raw, 'date')),
    doi: text(raw, 'doi'),
    url: '',
  }
}

type LegacySkill = { name: string; category: string }

function readLegacySkill(raw: unknown): LegacySkill | null {
  if (!isRecord(raw)) return null
  const name = text(raw, 'name').trim()
  if (name === '') return null
  const category = text(raw, 'category')
  const known = LEGACY_SKILL_GROUPS.some((group) => group.category === category)
  return { name, category: known ? category : 'other' }
}

function readSkillGroups(raw: unknown, newId: NewId): V3SkillGroup[] {
  const skills = readList(raw, readLegacySkill)
  return LEGACY_SKILL_GROUPS.map(({ category, name }) => ({
    id: newId(),
    name,
    skills: skills
      .filter((skill) => skill.category === category)
      .map((skill) => ({ id: newId(), name: skill.name })),
  })).filter((group) => group.skills.length > 0)
}

function section<Type extends V3Section['type']>(
  type: Type,
  content: Extract<V3Section, { type: Type }>['content'],
  newId: NewId,
): V3Section {
  return { id: newId(), type, title: V3_DEFAULTS.titles[type], visible: true, content } as V3Section
}

function readSections(state: UnknownRecord, newId: NewId): V3Section[] {
  const entries = <T>(raw: unknown, read: (item: unknown, newId: NewId) => T | null) =>
    readList(raw, (item) => read(item, newId))
  const certifications = entries(state.certifications, readCertification)
  const publications = entries(state.publications, readPublication)
  const sections: V3Section[] = [
    section('summary', { text: richText(readString(state.summary)) }, newId),
    section('experience', { entries: entries(state.experience, readExperience) }, newId),
    section('education', { entries: entries(state.education, readEducation) }, newId),
    section('skills', { entries: readSkillGroups(state.skills, newId) }, newId),
  ]
  if (certifications.length > 0) sections.push(section('certifications', { entries: certifications }, newId))
  if (publications.length > 0) sections.push(section('publications', { entries: publications }, newId))
  return sections
}

/** The old Classic template has a new Classic template; all other old templates become Modern. */
function readTemplateId(raw: unknown): string {
  return raw === 'classic' ? 'classic' : 'modern'
}

export const v2ToV3: Migration = {
  from: 2,
  to: 3,
  migrate(state, { now, locale, newId }): V3CV | null {
    if (!isRecord(state)) return null
    return {
      id: newId(),
      name: V3_DEFAULTS.name,
      schemaVersion: 3,
      createdAt: now,
      updatedAt: now,
      lastBackupAt: null,
      templateId: readTemplateId(state.selectedTemplate),
      styleOptions: { ...V3_DEFAULTS.styleOptions },
      paperSize: paperSizeFor(locale),
      contactDetails: readContactDetails(state.personal, newId),
      sections: readSections(state, newId),
    }
  },
}
