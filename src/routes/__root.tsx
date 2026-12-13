/// <reference types="vite/client" />
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  useMatches,
} from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import * as React from 'react'
import { AnalyticsProvider } from '~/app/analytics'
import { browserAnalytics } from '~/app/browser-analytics'
import { DefaultCatchBoundary } from '~/components/DefaultCatchBoundary'
import { NotFound } from '~/components/NotFound'
import { RouteFocus } from '~/components/RouteFocus'
import { SiteHeader } from '~/components/SiteHeader'
import appCss from '~/styles/app.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      // Requests from the page (also the analytics requests) carry only the origin, never a path (an editor URL holds a CV id).
      {
        name: 'referrer',
        content: 'strict-origin',
      },
      {
        name: 'theme-color',
        content: '#0f172a',
      },
      {
        name: 'msapplication-TileColor',
        content: '#0f172a',
      },
      {
        name: 'apple-mobile-web-app-capable',
        content: 'yes',
      },
      {
        name: 'apple-mobile-web-app-status-bar-style',
        content: 'black-translucent',
      },
      {
        name: 'apple-mobile-web-app-title',
        content: 'CraftCV',
      },
      {
        name: 'application-name',
        content: 'CraftCV',
      },
      {
        name: 'format-detection',
        content: 'telephone=no',
      },
      { title: 'CraftCV' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/favicon.svg',
      },
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/apple-touch-icon.png',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: '/favicon-32x32.png',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '16x16',
        href: '/favicon-16x16.png',
      },
      { rel: 'manifest', href: '/site.webmanifest', color: '#ffffff' },
      { rel: 'icon', href: '/favicon.ico' },
    ],
  }),
  errorComponent: (props) => {
    return (
      <RootDocument>
        <DefaultCatchBoundary {...props} />
      </RootDocument>
    )
  },
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /** False on a route with its own bar (the Editor): the site header does not show. */
    siteHeader?: boolean
  }
}

/** True unless a matched route turns the site header off (`staticData.siteHeader: false`). */
function useShowsSiteHeader(): boolean {
  return useMatches({ select: (matches) => !matches.some((match) => match.staticData?.siteHeader === false) })
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const showsSiteHeader = useShowsSiteHeader()
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="antialiased">
        <AnalyticsProvider analytics={browserAnalytics}>
          {showsSiteHeader ? <SiteHeader /> : null}
          <RouteFocus>{children}</RouteFocus>
        </AnalyticsProvider>
        <TanStackRouterDevtools position="bottom-right" />
        <Scripts />
      </body>
    </html>
  )
}
