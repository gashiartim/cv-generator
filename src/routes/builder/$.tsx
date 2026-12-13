import { createFileRoute, redirect } from '@tanstack/react-router'

/** The old wizard step URLs (/builder/personal, ...). The editor replaces the wizard. */
export const Route = createFileRoute('/builder/$')({
  beforeLoad: () => {
    throw redirect({ to: '/editor', replace: true })
  },
})
