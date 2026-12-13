import type { Connect, Plugin } from 'vite'
import { findSiteFile, siteFiles, type SiteFiles } from '../src/utils/site-files.ts'

/**
 * The dev-server middleware: answers a request for one of the site files,
 * and passes every other request on.
 */
export function siteFilesMiddleware(files: () => SiteFiles): Connect.NextHandleFunction {
  return (request, response, next) => {
    const file = findSiteFile(files(), request.url)
    if (!file) return next()
    response.setHeader('Content-Type', file.contentType)
    response.end(file.body)
  }
}

/**
 * Serves `robots.txt` and `sitemap.xml` (made for the site address of the
 * instance) on the dev server, and writes them into the client build
 * (`dist/client`), where the server gives them as static files. The texts are
 * made one time, on first use (the site address is known after the config is resolved).
 */
export function siteFilesPlugin(siteUrl: () => string): Plugin {
  let made: SiteFiles | null = null
  const files = () => (made ??= siteFiles(siteUrl()))
  return {
    name: 'craftcv:site-files',
    configureServer(server) {
      server.middlewares.use(siteFilesMiddleware(files))
    },
    generateBundle() {
      if (this.environment.name !== 'client') return
      for (const [fileName, { body }] of files()) {
        this.emitFile({ type: 'asset', fileName, source: body })
      }
    },
  }
}
