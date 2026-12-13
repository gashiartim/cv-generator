import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { defineConfig } from 'vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { instanceSettingsPlugin } from './vite-plugins/instance-settings.ts'
import { siteFilesPlugin } from './vite-plugins/site-files.ts'

// The instance settings (src/utils/instance-settings.ts). A production build
// stops here when VITE_SITE_URL is missing or not valid.
const instanceSettings = instanceSettingsPlugin()

export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    instanceSettings,
    siteFilesPlugin(() => instanceSettings.settings().siteUrl),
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
