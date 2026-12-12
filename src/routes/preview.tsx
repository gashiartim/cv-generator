import { createFileRoute, redirect } from '@tanstack/react-router'

/** The old preview URL. The editor shows the Preview next to the form. */
export const Route = createFileRoute('/preview')({
  beforeLoad: () => {
    throw redirect({ to: '/editor', replace: true })
  },
})
