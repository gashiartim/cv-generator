/// <reference types="vite/client" />
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import * as React from 'react'
import type { QueryClient } from '@tanstack/react-query'
import { DefaultCatchBoundary } from '~/components/DefaultCatchBoundary'
import { NotFound } from '~/components/NotFound'
import appCss from '~/styles/app.css?url'
import { 
  generateSEO, 
  seoPresets, 
  generateWebsiteSchema,
  generateSoftwareApplicationSchema,
  generateHowToSchema,
  generateFAQSchema,
  jsonLdScript,
} from '~/utils/seo'

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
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
      ...generateSEO({
        ...seoPresets.home,
        url: '/',
      }),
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
      // Preconnect to external domains
      { rel: 'preconnect', href: 'https://www.artimgashi.dev' },
    ],
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(generateWebsiteSchema()),
      },
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(generateSoftwareApplicationSchema()),
      },
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(generateHowToSchema()),
      },
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(generateFAQSchema()),
      },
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

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="antialiased">
        <div className="flex items-center gap-4 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Link
            to="/"
            activeProps={{ className: 'font-bold' }}
            activeOptions={{ exact: true }}
            className="text-sm"
          >
            CraftCV
          </Link>
          <Link
            to="/builder/personal"
            activeProps={{ className: 'font-bold' }}
            className="text-sm"
          >
            Builder
          </Link>
          <Link
            to="/preview"
            activeProps={{ className: 'font-bold' }}
            className="text-sm"
          >
            Preview
          </Link>
          <span className="ml-auto text-xs text-slate-400 dark:text-slate-500">
            by{' '}
            <a
              href="https://www.artimgashi.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 underline-offset-2 transition-colors hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
            >
              artimgashi.dev
            </a>
          </span>
        </div>
        {children}
        <TanStackRouterDevtools position="bottom-right" />
        <ReactQueryDevtools buttonPosition="bottom-left" />
        <Scripts />
      </body>
    </html>
  )
}
