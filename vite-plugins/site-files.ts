import type { Plugin } from 'vite'
import { siteFiles } from '../src/utils/site-files.ts'

/**
 * Serves `robots.txt` and `sitemap.xml` (made for the site address of the
 * instance) on the dev server, and writes them into the client build
 * (`dist/client`), where the server gives them as static files.
 */
export function siteFilesPlugin(siteUrl: () => string): Plugin {
  return {
    name: 'craftcv:site-files',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split('?')[0]?.slice(1) ?? ''
        const files: Record<string, string> = siteFiles(siteUrl())
        if (!(path in files)) return next()
        response.setHeader('Content-Type', path.endsWith('.xml') ? 'application/xml' : 'text/plain; charset=utf-8')
        response.end(files[path])
      })
    },
    generateBundle() {
      if (this.environment.name !== 'client') return
      for (const [fileName, source] of Object.entries(siteFiles(siteUrl()))) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
  }
}
