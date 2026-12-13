import { createContext, useContext, type ReactNode } from 'react'
import type { AppServices } from '~/app/app-services'

/** The one context of the app services. Consumers use the need-based hooks of `app-services.tsx`. */
const AppServicesContext = createContext<AppServices | null>(null)

export function AppServicesProvider({ services, children }: { services: AppServices; children: ReactNode }) {
  return <AppServicesContext.Provider value={services}>{children}</AppServicesContext.Provider>
}

/** All services. Only the need-based hooks call it. */
export function useAppServices(): AppServices {
  const services = useContext(AppServicesContext)
  if (!services) throw new Error('The app services are missing: mount the route inside BrowserServicesBoundary')
  return services
}
