import { createBullet, type Bullet } from '~/cv/model/bullet'
import { createLink, type ContactDetails, type Link } from '~/cv/model/contact-details'
import { parseLegacyDate, parseLegacyEndDate, PRESENT } from '~/cv/model/cv-date'
import { DEFAULT_CV_NAME } from '~/cv/model/cv'
import { createId } from '~/cv/model/id'
import { defaultPaperSize } from '~/cv/model/paper-size'
import { richTextFromPlain } from '~/cv/model/rich-text'
import { createDefaultStyleOptions } from '~/cv/model/style-options'
import type { Migration } from '~/cv/migrations/migration'
import { isRecord, readBoolean, readId, readList, readString, type UnknownRecord } from '~/cv/read/guards'
import type { CertificationEntry } from '~/cv/sections/certifications'
import { createSection } from '~/cv/sections/create-section'
import type { EducationEntry } from '~/cv/sections/education'
import type { ExperienceEntry } from '~/cv/sections/experience'
import type { PublicationEntry } from '~/cv/sections/publications'
import type { Section } from '~/cv/sections/registry'
import type { SkillGroup } from '~/cv/sections/skills'

/**
 * Old `localStorage` data, version 2 (one CV, fixed sections, free-text dates)
 * to the CV model, version 3. No content is lost: free-text dates that cannot
 * be parsed are kept as text, and fields with no new place go to the entry
 * paragraph. Entries with no content at all (the empty placeholders of the old
 * builder) are dropped.
 */

function hasContent(...values: string[]): boolean {
  return values.some((value) => value.trim() !== '')
}

function text(record: UnknownRecord, key: string): string {
  return readString(record[key])
}

function readLegacyBullets(raw: unknown): Bullet[] {
  return readList(raw, (item) => {
    const value = readString(item)
    return hasContent(value) ? createBullet(richTextFromPlain(value)) : null
  })
}

function readLegacyLinks(personal: UnknownRecord): Link[] {
  return [text(personal, 'linkedin'), text(personal, 'website')]
    .filter((url) => hasContent(url))
    .map((url) => createLink(url))
}

function readContactDetails(raw: unknown): ContactDetails {
  const personal = isRecord(raw) ? raw : {}
  return {
    name: text(personal, 'name'),
    professionalTitle: text(personal, 'title'),
    email: text(personal, 'email'),
    phone: text(personal, 'phone'),
    location: text(personal, 'location'),
    links: readLegacyLinks(personal),
    photo: null,
    showPhoto: false,
  }
}

function readExperience(raw: unknown): ExperienceEntry | null {
  if (!isRecord(raw)) return null
  const bullets = readLegacyBullets(raw.bullets)
  const fields = [text(raw, 'role'), text(raw, 'company'), text(raw, 'startDate'), text(raw, 'endDate')]
  if (!hasContent(...fields) && bullets.length === 0) return null
  return {
    id: readId(raw.id),
    role: text(raw, 'role'),
    company: text(raw, 'company'),
    location: '',
    startDate: parseLegacyDate(text(raw, 'startDate')),
    endDate: readBoolean(raw.isCurrent, false) ? PRESENT : parseLegacyEndDate(text(raw, 'endDate')),
    paragraph: [],
    bullets,
  }
}

function readEducation(raw: unknown): EducationEntry | null {
  if (!isRecord(raw)) return null
  const keys = ['school', 'degree', 'field', 'startDate', 'endDate', 'gpa', 'honors']
  if (!hasContent(...keys.map((key) => text(raw, key)))) return null
  return {
    id: readId(raw.id),
    degree: text(raw, 'degree'),
    field: text(raw, 'field'),
    school: text(raw, 'school'),
    location: '',
    startDate: parseLegacyDate(text(raw, 'startDate')),
    endDate: parseLegacyEndDate(text(raw, 'endDate')),
    grade: text(raw, 'gpa'),
    paragraph: richTextFromPlain(text(raw, 'honors')),
    bullets: [],
  }
}

function readCertification(raw: unknown): CertificationEntry | null {
  if (!isRecord(raw)) return null
  const keys = ['name', 'issuer', 'date', 'credentialId', 'url']
  if (!hasContent(...keys.map((key) => text(raw, key)))) return null
  return {
    id: readId(raw.id),
    name: text(raw, 'name'),
    issuer: text(raw, 'issuer'),
    date: parseLegacyDate(text(raw, 'date')),
    credentialId: text(raw, 'credentialId'),
    url: text(raw, 'url'),
  }
}

function readPublication(raw: unknown): PublicationEntry | null {
  if (!isRecord(raw)) return null
  const keys = ['title', 'journal', 'date', 'authors', 'doi']
  if (!hasContent(...keys.map((key) => text(raw, key)))) return null
  return {
    id: readId(raw.id),
    title: text(raw, 'title'),
    authors: text(raw, 'authors'),
    venue: text(raw, 'journal'),
    date: parseLegacyDate(text(raw, 'date')),
    doi: text(raw, 'doi'),
    url: '',
  }
}

/** The old fixed skill categories, in display order, with the skill group name for each. */
const LEGACY_SKILL_GROUPS = [
  { category: 'technical', name: 'Technical skills' },
  { category: 'soft', name: 'Soft skills' },
  { category: 'languages', name: 'Languages' },
  { category: 'tools', name: 'Tools' },
  { category: 'other', name: 'Other' },
] as const

type LegacySkill = { name: string; category: string }

function readLegacySkill(raw: unknown): LegacySkill | null {
  if (!isRecord(raw)) return null
  const name = text(raw, 'name').trim()
  if (name === '') return null
  const category = text(raw, 'category')
  const known = LEGACY_SKILL_GROUPS.some((group) => group.category === category)
  return { name, category: known ? category : 'other' }
}

function readSkillGroups(raw: unknown): SkillGroup[] {
  const skills = readList(raw, readLegacySkill)
  return LEGACY_SKILL_GROUPS.map(({ category, name }) => ({
    id: createId(),
    name,
    skills: skills.filter((skill) => skill.category === category).map((skill) => ({ id: createId(), name: skill.name })),
  })).filter((group) => group.skills.length > 0)
}

function readSections(state: UnknownRecord): Section[] {
  const certifications = readList(state.certifications, readCertification)
  const publications = readList(state.publications, readPublication)
  const sections: Section[] = [
    { ...createSection('summary'), content: { text: richTextFromPlain(readString(state.summary)) } },
    { ...createSection('experience'), content: { entries: readList(state.experience, readExperience) } },
    { ...createSection('education'), content: { entries: readList(state.education, readEducation) } },
    { ...createSection('skills'), content: { entries: readSkillGroups(state.skills) } },
  ]
  if (certifications.length > 0) sections.push({ ...createSection('certifications'), content: { entries: certifications } })
  if (publications.length > 0) sections.push({ ...createSection('publications'), content: { entries: publications } })
  return sections
}

/** The old Classic template has a new Classic template; all other old templates become Modern. */
function readTemplateId(raw: unknown): string {
  return raw === 'classic' ? 'classic' : 'modern'
}

export const v2ToV3: Migration = {
  from: 2,
  to: 3,
  migrate(state, context) {
    if (!isRecord(state)) return null
    return {
      id: createId(),
      name: DEFAULT_CV_NAME,
      schemaVersion: 3,
      createdAt: context.now,
      updatedAt: context.now,
      lastBackupAt: null,
      templateId: readTemplateId(state.selectedTemplate),
      styleOptions: createDefaultStyleOptions(),
      paperSize: defaultPaperSize(context.locale),
      contactDetails: readContactDetails(state.personal),
      sections: readSections(state),
    }
  },
}
