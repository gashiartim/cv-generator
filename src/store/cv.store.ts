import { useEffect } from 'react'
import { useSelector } from '@tanstack/react-store'
import { Store } from '@tanstack/store'
import {
  createDefaultCVState,
  createEmptyCertification,
  createEmptyEducation,
  createEmptyExperience,
  createId,
} from '~/store/cv.defaults'
import type {
  CVCertification,
  CVEducation,
  CVExperience,
  CVPersonal,
  CVPublication,
  CVSkill,
  CVState,
  CVTemplate,
  SkillCategory,
} from '~/store/cv.types'

const STORAGE_KEY = 'craftcv:state'
const STORAGE_VERSION = 2

type PersistedCVState = {
  version: number
  state: CVState
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function normalizeExperience(item: CVExperience): CVExperience {
  return {
    ...item,
    endDate: item.endDate ?? '',
    isCurrent: Boolean(item.isCurrent),
    bullets: item.bullets.length ? item.bullets : [''],
  }
}

// Migrate old string[] skills to CVSkill[] objects
function normalizeSkills(skills: unknown): CVSkill[] {
  if (!Array.isArray(skills)) return []
  return skills.map((s) => {
    if (typeof s === 'string') {
      return { id: createId(), name: s, category: 'technical' as SkillCategory }
    }
    if (isRecord(s) && typeof s.name === 'string') {
      return {
        id: typeof s.id === 'string' ? s.id : createId(),
        name: s.name,
        category: (s.category as SkillCategory) ?? 'technical',
      }
    }
    return null
  }).filter((s): s is CVSkill => s !== null && s.name.trim() !== '')
}

function migrateState(value: unknown): CVState | null {
  if (!isRecord(value)) return null

  let raw: unknown = value

  // Unwrap versioned wrapper
  if ('version' in value && 'state' in value) {
    raw = (value as PersistedCVState).state
  }

  if (!isRecord(raw)) return null

  const defaults = createDefaultCVState()

  const personal: CVPersonal = isRecord(raw.personal)
    ? {
        name: String(raw.personal.name ?? ''),
        email: String(raw.personal.email ?? ''),
        phone: String(raw.personal.phone ?? ''),
        location: String(raw.personal.location ?? ''),
        linkedin: String(raw.personal.linkedin ?? ''),
        website: String(raw.personal.website ?? ''),
        title: String((raw.personal as Record<string, unknown>).title ?? ''),
      }
    : defaults.personal

  const experience = Array.isArray(raw.experience)
    ? raw.experience.map((item) => {
        if (!isRecord(item)) return null
        const exp = item as CVExperience
        if (exp.endDate === 'Present') {
          return normalizeExperience({ ...exp, endDate: '', isCurrent: true })
        }
        return normalizeExperience(exp)
      }).filter((e): e is CVExperience => e !== null)
    : defaults.experience

  const education: CVEducation[] = Array.isArray(raw.education)
    ? raw.education
        .map((item): CVEducation | null => {
          if (!isRecord(item)) return null
          const edu = item as Record<string, unknown>
          return {
            id: String(edu.id ?? createId()),
            school: String(edu.school ?? ''),
            degree: String(edu.degree ?? ''),
            field: String(edu.field ?? ''),
            startDate: String(edu.startDate ?? ''),
            endDate: String(edu.endDate ?? ''),
            gpa: String(edu.gpa ?? ''),
            honors: String(edu.honors ?? ''),
          }
        })
        .filter((e): e is CVEducation => e !== null)
    : defaults.education

  return {
    personal,
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    experience: experience.length ? experience : [createEmptyExperience()],
    education: education.length ? education : [createEmptyEducation()],
    skills: normalizeSkills(raw.skills),
    certifications: Array.isArray(raw.certifications)
      ? (raw.certifications as CVCertification[])
      : [],
    publications: Array.isArray(raw.publications)
      ? (raw.publications as CVPublication[])
      : [],
    selectedTemplate:
      typeof raw.selectedTemplate === 'string'
        ? (raw.selectedTemplate as CVTemplate)
        : 'modern',
  }
}

function readStateFromStorage(): CVState | null {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return migrateState(JSON.parse(raw))
  } catch {
    return null
  }
}

function persistState(state: CVState) {
  if (typeof window === 'undefined') return
  const payload: PersistedCVState = { version: STORAGE_VERSION, state }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

const defaultState = createDefaultCVState()
export const cvStore = new Store<CVState>(defaultState)

// `hydrated` is a module-level singleton. This is intentionally client-only:
// `hydrateCVStore` must only be called inside a `useEffect` (via `useHydrateCVStore`)
// so it never runs on the server. Calling it in a route loader or server context
// would set this flag on the SSR singleton and prevent client hydration for
// subsequent requests.
let hydrated = false

export function hydrateCVStore() {
  if (hydrated) return
  hydrated = true
  const persisted = readStateFromStorage()
  if (persisted) {
    cvStore.setState(() => persisted)
    return
  }
  persistState(cvStore.state)
}

function updateState(updater: (prev: CVState) => CVState) {
  cvStore.setState((prev) => {
    const next = updater(prev)
    persistState(next)
    return next
  })
}

export const cvActions = {
  reset() {
    const next = createDefaultCVState()
    cvStore.setState(() => next)
    persistState(next)
  },

  replaceState(next: CVState) {
    cvStore.setState(() => next)
    persistState(next)
  },

  setPersonalField<K extends keyof CVPersonal>(field: K, value: CVPersonal[K]) {
    updateState((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }))
  },

  setSummary(value: string) {
    updateState((prev) => ({ ...prev, summary: value }))
  },

  // --- Experience ---
  addExperience() {
    updateState((prev) => ({
      ...prev,
      experience: [...prev.experience, createEmptyExperience()],
    }))
  },

  updateExperience(id: string, patch: Partial<CVExperience>) {
    updateState((prev) => ({
      ...prev,
      experience: prev.experience.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }))
  },

  removeExperience(id: string) {
    updateState((prev) => {
      const next = prev.experience.filter((item) => item.id !== id)
      return { ...prev, experience: next.length ? next : [createEmptyExperience()] }
    })
  },

  addExperienceBullet(id: string) {
    updateState((prev) => ({
      ...prev,
      experience: prev.experience.map((item) =>
        item.id === id ? { ...item, bullets: [...item.bullets, ''] } : item,
      ),
    }))
  },

  updateExperienceBullet(id: string, index: number, value: string) {
    updateState((prev) => ({
      ...prev,
      experience: prev.experience.map((item) =>
        item.id === id
          ? { ...item, bullets: item.bullets.map((b, i) => (i === index ? value : b)) }
          : item,
      ),
    }))
  },

  removeExperienceBullet(id: string, index: number) {
    updateState((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => {
        if (item.id !== id) return item
        const bullets = item.bullets.filter((_, i) => i !== index)
        return { ...item, bullets: bullets.length ? bullets : [''] }
      }),
    }))
  },

  // --- Education ---
  addEducation() {
    updateState((prev) => ({
      ...prev,
      education: [...prev.education, createEmptyEducation()],
    }))
  },

  updateEducation(id: string, patch: Partial<CVEducation>) {
    updateState((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }))
  },

  removeEducation(id: string) {
    updateState((prev) => {
      const next = prev.education.filter((item) => item.id !== id)
      return { ...prev, education: next.length ? next : [createEmptyEducation()] }
    })
  },

  // --- Skills ---
  // Returns true if added, false if duplicate or empty
  addSkill(name: string, category: SkillCategory = 'technical'): boolean {
    const trimmed = name.trim()
    if (!trimmed) return false

    let added = false
    updateState((prev) => {
      const alreadyExists = prev.skills.some(
        (s) => s.name.toLowerCase() === trimmed.toLowerCase(),
      )
      if (alreadyExists) return prev
      added = true
      return {
        ...prev,
        skills: [...prev.skills, { id: createId(), name: trimmed, category }],
      }
    })
    return added
  },

  updateSkillCategory(id: string, category: SkillCategory) {
    updateState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, category } : s)),
    }))
  },

  removeSkill(id: string) {
    updateState((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }))
  },

  // --- Certifications ---
  addCertification() {
    updateState((prev) => ({
      ...prev,
      certifications: [...prev.certifications, createEmptyCertification()],
    }))
  },

  updateCertification(id: string, patch: Partial<CVCertification>) {
    updateState((prev) => ({
      ...prev,
      certifications: prev.certifications.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }))
  },

  removeCertification(id: string) {
    updateState((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((item) => item.id !== id),
    }))
  },

  // --- Publications ---
  addPublication() {
    updateState((prev) => ({
      ...prev,
      publications: [
        ...prev.publications,
        {
          id: createId(),
          title: '',
          journal: '',
          date: '',
          authors: '',
          doi: '',
        },
      ],
    }))
  },

  updatePublication(id: string, patch: Partial<CVPublication>) {
    updateState((prev) => ({
      ...prev,
      publications: prev.publications.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }))
  },

  removePublication(id: string) {
    updateState((prev) => ({
      ...prev,
      publications: prev.publications.filter((item) => item.id !== id),
    }))
  },

  setSelectedTemplate(template: CVTemplate) {
    updateState((prev) => ({ ...prev, selectedTemplate: template }))
  },
}

export function useCVStore<T>(selector: (state: CVState) => T) {
  return useSelector(cvStore, selector)
}

export function useHydrateCVStore() {
  useEffect(() => {
    hydrateCVStore()
  }, [])
}
