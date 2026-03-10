import type {
  CVCertification,
  CVEducation,
  CVExperience,
  CVPersonal,
  CVPublication,
  CVSkill,
  CVState,
  SkillCategory,
} from '~/store/cv.types'

export function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2, 10)
}

export function createEmptyPersonal(): CVPersonal {
  return {
    name: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    website: '',
    title: '',
  }
}

export function createEmptyExperience(): CVExperience {
  return {
    id: createId(),
    company: '',
    role: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    bullets: [''],
  }
}

export function createEmptyEducation(): CVEducation {
  return {
    id: createId(),
    school: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    gpa: '',
    honors: '',
  }
}

export function createEmptySkill(category: SkillCategory = 'technical'): CVSkill {
  return {
    id: createId(),
    name: '',
    category,
  }
}

export function createEmptyCertification(): CVCertification {
  return {
    id: createId(),
    name: '',
    issuer: '',
    date: '',
    credentialId: '',
    url: '',
  }
}

export function createEmptyPublication(): CVPublication {
  return {
    id: createId(),
    title: '',
    journal: '',
    date: '',
    authors: '',
    doi: '',
  }
}

export function createDefaultCVState(): CVState {
  return {
    personal: createEmptyPersonal(),
    summary: '',
    experience: [createEmptyExperience()],
    education: [createEmptyEducation()],
    skills: [],
    certifications: [],
    publications: [],
    selectedTemplate: 'modern',
  }
}
