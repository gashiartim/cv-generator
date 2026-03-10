export type CVTemplate =
  | 'modern'
  | 'classic'
  | 'minimal'
  | 'executive'
  | 'technical'
  | 'creative'
  | 'academic'

export type SkillCategory = 'technical' | 'soft' | 'languages' | 'tools' | 'other'

export type CVSkill = {
  id: string
  name: string
  category: SkillCategory
}

export type CVPersonal = {
  name: string
  email: string
  phone: string
  location: string
  linkedin: string
  website: string
  title: string
}

export type CVExperience = {
  id: string
  company: string
  role: string
  startDate: string
  endDate?: string
  isCurrent: boolean
  bullets: string[]
}

export type CVEducation = {
  id: string
  school: string
  degree: string
  field: string
  startDate: string
  endDate: string
  gpa?: string
  honors?: string
}

export type CVCertification = {
  id: string
  name: string
  issuer: string
  date: string
  credentialId?: string
  url?: string
}

export type CVPublication = {
  id: string
  title: string
  journal: string
  date: string
  authors: string
  doi?: string
}

export type CVState = {
  personal: CVPersonal
  summary: string
  experience: CVExperience[]
  education: CVEducation[]
  skills: CVSkill[]
  certifications: CVCertification[]
  publications: CVPublication[]
  selectedTemplate: CVTemplate
}
