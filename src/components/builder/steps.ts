export const builderSteps = [
  {
    id: 'personal',
    title: 'Personal',
    path: '/builder/personal',
  },
  {
    id: 'summary',
    title: 'Summary',
    path: '/builder/summary',
  },
  {
    id: 'experience',
    title: 'Experience',
    path: '/builder/experience',
  },
  {
    id: 'education',
    title: 'Education',
    path: '/builder/education',
  },
  {
    id: 'skills',
    title: 'Skills',
    path: '/builder/skills',
  },
  {
    id: 'certifications',
    title: 'Certifications',
    path: '/builder/certifications',
  },
] as const

export type BuilderStepId = (typeof builderSteps)[number]['id']

export function getBuilderStepByPath(pathname: string) {
  return builderSteps.find((step) => pathname.startsWith(step.path)) ?? builderSteps[0]
}

export function getBuilderStepIndex(pathname: string) {
  return builderSteps.findIndex((step) => pathname.startsWith(step.path))
}

export function getNextBuilderStepPath(pathname: string) {
  const currentIndex = getBuilderStepIndex(pathname)
  if (currentIndex < 0 || currentIndex >= builderSteps.length - 1) {
    return '/preview'
  }

  return builderSteps[currentIndex + 1].path
}

export function getPreviousBuilderStepPath(pathname: string) {
  const currentIndex = getBuilderStepIndex(pathname)
  if (currentIndex <= 0) {
    return '/'
  }

  return builderSteps[currentIndex - 1].path
}
