import type { BuilderStepId } from '~/components/builder/steps'
import type { CVEducation, CVExperience, CVPersonal, CVState } from '~/store/cv.types'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type PersonalErrors = Partial<Record<keyof CVPersonal, string>>

export type SummaryErrors = {
  summary?: string
}

export type ExperienceErrors = Array<{
  company?: string
  role?: string
  startDate?: string
  endDate?: string
  bullets?: string
}>

export type EducationErrors = Array<{
  school?: string
  degree?: string
  field?: string
  startDate?: string
  endDate?: string
}>

export type SkillsErrors = {
  skills?: string
}

export function hasErrors(value: Record<string, string | undefined>) {
  return Object.values(value).some(Boolean)
}

export function hasListErrors<T extends Record<string, string | undefined>>(
  value: T[],
) {
  return value.some((entry) => hasErrors(entry))
}

export function validatePersonal(personal: CVPersonal): PersonalErrors {
  const errors: PersonalErrors = {}

  if (!personal.name.trim()) {
    errors.name = 'Name is required'
  }

  if (!personal.email.trim()) {
    errors.email = 'Email is required'
  } else if (!emailRegex.test(personal.email.trim())) {
    errors.email = 'Use a valid email address'
  }

  if (!personal.phone.trim()) {
    errors.phone = 'Phone is required'
  }

  if (!personal.location.trim()) {
    errors.location = 'Location is required'
  }

  return errors
}

export function validateSummary(summary: string): SummaryErrors {
  if (summary.trim().length < 40) {
    return {
      summary: 'Write at least 40 characters',
    }
  }

  return {}
}

function validateExperienceEntry(item: CVExperience) {
  const errors: ExperienceErrors[number] = {}

  if (!item.company.trim()) {
    errors.company = 'Company is required'
  }

  if (!item.role.trim()) {
    errors.role = 'Role is required'
  }

  if (!item.startDate.trim()) {
    errors.startDate = 'Start date is required'
  }

  if (!item.isCurrent && !item.endDate?.trim()) {
    errors.endDate = 'End date is required'
  }

  const validBullets = item.bullets.map((bullet) => bullet.trim()).filter(Boolean)
  if (validBullets.length === 0) {
    errors.bullets = 'Add at least one bullet point'
  }

  return errors
}

export function validateExperience(experience: CVExperience[]): ExperienceErrors {
  if (experience.length === 0) {
    return [{ company: 'Add at least one role' }]
  }

  return experience.map(validateExperienceEntry)
}

function validateEducationEntry(item: CVEducation) {
  const errors: EducationErrors[number] = {}

  if (!item.school.trim()) {
    errors.school = 'School is required'
  }

  if (!item.degree.trim()) {
    errors.degree = 'Degree is required'
  }

  if (!item.field.trim()) {
    errors.field = 'Field is required'
  }

  if (!item.startDate.trim()) {
    errors.startDate = 'Start date is required'
  }

  if (!item.endDate.trim()) {
    errors.endDate = 'End date is required'
  }

  return errors
}

export function validateEducation(education: CVEducation[]): EducationErrors {
  if (education.length === 0) {
    return [{ school: 'Add at least one education entry' }]
  }

  return education.map(validateEducationEntry)
}

export function validateSkills(skills: string[]): SkillsErrors {
  if (skills.length < 3) {
    return {
      skills: 'Add at least 3 skills',
    }
  }

  return {}
}

export function isStepComplete(state: CVState, stepId: BuilderStepId): boolean {
  switch (stepId) {
    case 'personal':
      return !hasErrors(validatePersonal(state.personal))
    case 'summary':
      return !hasErrors(validateSummary(state.summary))
    case 'experience':
      return !hasListErrors(validateExperience(state.experience))
    case 'education':
      return !hasListErrors(validateEducation(state.education))
    case 'skills':
      return !hasErrors(validateSkills(state.skills))
    default: {
      // Exhaustiveness check: TypeScript will error here if a new BuilderStepId
      // is added to builderSteps without a corresponding case above.
      const _exhaustive: never = stepId
      return _exhaustive
    }
  }
}
