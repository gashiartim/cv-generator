import { createFileRoute, Outlet } from '@tanstack/react-router'
import { BrowserServicesBoundary } from '~/app/BrowserServicesBoundary'

/** The CV list routes. They run in the browser only: the services (storage, PDF) come from the app edge. */
export const Route = createFileRoute('/cvs')({
  component: CVListLayout,
})

function CVListLayout() {
  return (
    <BrowserServicesBoundary>
      <Outlet />
    </BrowserServicesBoundary>
  )
}
