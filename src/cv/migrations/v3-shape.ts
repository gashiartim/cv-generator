/**
 * A frozen snapshot of the CV shape of schema version 3. The v2 → v3 step
 * writes this shape. Do not change it when the current model changes: write a
 * new step and a new snapshot.
 */
export type V3Span = { text: string; bold?: true; italic?: true; href?: string }
export type V3RichText = V3Span[]
export type V3Date = { kind: 'date'; year: number; month: number | null } | { kind: 'text'; text: string }
export type V3EndDate = V3Date | { kind: 'present' }
export type V3Bullet = { id: string; text: V3RichText }

export type V3ExperienceEntry = {
  id: string
  role: string
  company: string
  location: string
  startDate: V3Date | null
  endDate: V3EndDate | null
  paragraph: V3RichText
  bullets: V3Bullet[]
}

export type V3EducationEntry = {
  id: string
  degree: string
  field: string
  school: string
  location: string
  startDate: V3Date | null
  endDate: V3EndDate | null
  grade: string
  paragraph: V3RichText
  bullets: V3Bullet[]
}

export type V3SkillGroup = { id: string; name: string; skills: { id: string; name: string }[] }

export type V3CertificationEntry = {
  id: string
  name: string
  issuer: string
  date: V3Date | null
  credentialId: string
  url: string
}

export type V3PublicationEntry = {
  id: string
  title: string
  authors: string
  venue: string
  date: V3Date | null
  doi: string
  url: string
}

type V3SectionOf<Type extends string, Content> = {
  id: string
  type: Type
  title: string
  visible: boolean
  content: Content
}

export type V3Section =
  | V3SectionOf<'summary', { text: V3RichText }>
  | V3SectionOf<'experience', { entries: V3ExperienceEntry[] }>
  | V3SectionOf<'education', { entries: V3EducationEntry[] }>
  | V3SectionOf<'skills', { entries: V3SkillGroup[] }>
  | V3SectionOf<'certifications', { entries: V3CertificationEntry[] }>
  | V3SectionOf<'publications', { entries: V3PublicationEntry[] }>

export type V3CV = {
  id: string
  name: string
  schemaVersion: 3
  createdAt: string
  updatedAt: string
  lastBackupAt: string | null
  templateId: string
  styleOptions: { accentColor: string; fontPairId: string; density: 'compact' | 'normal' | 'relaxed' }
  paperSize: 'a4' | 'letter'
  contactDetails: {
    name: string
    professionalTitle: string
    email: string
    phone: string
    location: string
    links: { id: string; url: string; label: string }[]
    photo: { dataUrl: string } | null
    showPhoto: boolean
  }
  sections: V3Section[]
}
