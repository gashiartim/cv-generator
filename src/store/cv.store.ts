import { useEffect } from 'react'
import { useStore } from '@tanstack/react-store'
import { Store } from '@tanstack/store'
import {
  createDefaultCVState,
  createEmptyEducation,
  createEmptyExperience,
} from '~/store/cv.defaults'
import type {
  CVEducation,
  CVExperience,
  CVPersonal,
  CVState,
  CVTemplate,
} from '~/store/cv.types'

const STORAGE_KEY = 'craftcv:state'
const STORAGE_VERSION = 1

type PersistedCVState = {
  version: number
  state: CVState
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isCVState(value: unknown): value is CVState {
  if (!isRecord(value)) {
    return false
  }

  return (
    isRecord(value.personal) &&
    typeof value.summary === 'string' &&
    Array.isArray(value.experience) &&
    Array.isArray(value.education) &&
    Array.isArray(value.skills) &&
    typeof value.selectedTemplate === 'string'
  )
}

function normalizeExperience(item: CVExperience): CVExperience {
  return {
    ...item,
    endDate: item.endDate ?? '',
    isCurrent: Boolean(item.isCurrent),
    bullets: item.bullets.length ? item.bullets : [''],
  }
}

function migrateLegacyState(value: unknown): CVState | null {
  if (!isRecord(value)) {
    return null
  }

  if ('version' in value && 'state' in value) {
    const payload = value as PersistedCVState
    if (payload.version !== STORAGE_VERSION || !isCVState(payload.state)) {
      return null
    }

    return {
      ...payload.state,
      experience: payload.state.experience.map(normalizeExperience),
    }
  }

  if (!isCVState(value)) {
    return null
  }

  return {
    ...value,
    experience: value.experience.map((item) => {
      if (item.endDate === 'Present') {
        return {
          ...item,
          endDate: '',
          isCurrent: true,
        }
      }

      return normalizeExperience(item)
    }),
  }
}

function readStateFromStorage() {
  if (typeof window === 'undefined') {
    return null
  }

  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return null
  }

  try {
    return migrateLegacyState(JSON.parse(raw))
  } catch {
    return null
  }
}

function persistState(state: CVState) {
  if (typeof window === 'undefined') {
    return
  }

  const payload: PersistedCVState = {
    version: STORAGE_VERSION,
    state,
  }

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
  if (hydrated) {
    return
  }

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

  setPersonalField<K extends keyof CVPersonal>(field: K, value: CVPersonal[K]) {
    updateState((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        [field]: value,
      },
    }))
  },

  setSummary(value: string) {
    updateState((prev) => ({
      ...prev,
      summary: value,
    }))
  },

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
      return {
        ...prev,
        experience: next.length ? next : [createEmptyExperience()],
      }
    })
  },

  addExperienceBullet(id: string) {
    updateState((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => {
        if (item.id !== id) {
          return item
        }

        return {
          ...item,
          bullets: [...item.bullets, ''],
        }
      }),
    }))
  },

  updateExperienceBullet(id: string, index: number, value: string) {
    updateState((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => {
        if (item.id !== id) {
          return item
        }

        return {
          ...item,
          bullets: item.bullets.map((bullet, bulletIndex) =>
            bulletIndex === index ? value : bullet,
          ),
        }
      }),
    }))
  },

  removeExperienceBullet(id: string, index: number) {
    updateState((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => {
        if (item.id !== id) {
          return item
        }

        const bullets = item.bullets.filter((_, bulletIndex) => bulletIndex !== index)
        return {
          ...item,
          bullets: bullets.length ? bullets : [''],
        }
      }),
    }))
  },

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
      return {
        ...prev,
        education: next.length ? next : [createEmptyEducation()],
      }
    })
  },

  // Returns true if the skill was added, false if it was a duplicate or empty.
  addSkill(value: string): boolean {
    const trimmed = value.trim()
    if (!trimmed) {
      return false
    }

    let added = false

    updateState((prev) => {
      const alreadyExists = prev.skills.some(
        (skill) => skill.toLowerCase() === trimmed.toLowerCase(),
      )

      if (alreadyExists) {
        return prev
      }

      added = true
      return {
        ...prev,
        skills: [...prev.skills, trimmed],
      }
    })

    return added
  },

  removeSkill(value: string) {
    const lower = value.toLowerCase()
    updateState((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill.toLowerCase() !== lower),
    }))
  },

  setSelectedTemplate(template: CVTemplate) {
    updateState((prev) => ({
      ...prev,
      selectedTemplate: template,
    }))
  },
}

export function useCVStore<T>(selector: (state: CVState) => T) {
  return useStore(cvStore, selector)
}

export function useHydrateCVStore() {
  useEffect(() => {
    hydrateCVStore()
  }, [])
}
