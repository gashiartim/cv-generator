import { createFileRoute, redirect } from '@tanstack/react-router'

/** The old wizard URL. The editor replaces the wizard. */
export const Route = createFileRoute('/builder/')({
  beforeLoad: () => {
    throw redirect({ to: '/editor', replace: true })
  },
})
