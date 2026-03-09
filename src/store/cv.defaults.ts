import type {
  CVEducation,
  CVExperience,
  CVPersonal,
  CVState,
} from '~/store/cv.types'

function createId() {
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
  }
}

export function createDefaultCVState(): CVState {
  return {
    personal: createEmptyPersonal(),
    summary: '',
    experience: [createEmptyExperience()],
    education: [createEmptyEducation()],
    skills: [],
    selectedTemplate: 'modern',
  }
}
