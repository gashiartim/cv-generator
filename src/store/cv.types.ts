export type CVTemplate = 'modern' | 'classic' | 'minimal'

export type CVPersonal = {
  name: string
  email: string
  phone: string
  location: string
  linkedin: string
  website: string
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
}

export type CVState = {
  personal: CVPersonal
  summary: string
  experience: CVExperience[]
  education: CVEducation[]
  skills: string[]
  selectedTemplate: CVTemplate
}
