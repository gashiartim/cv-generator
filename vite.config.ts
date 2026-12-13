import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { defineConfig } from 'vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      // Only the landing page is rendered ahead of time (for search engines).
      // The CV list and the editor stay client-side: their data is in the
      // browser. No link crawl and no auto-discovery, so no other page is added.
      pages: [{ path: '/' }],
      prerender: {
        enabled: true,
        crawlLinks: false,
        autoStaticPathsDiscovery: false,
        failOnError: true,
      },
      sitemap: { enabled: false },
    }),
    viteReact(),
  ],
})
