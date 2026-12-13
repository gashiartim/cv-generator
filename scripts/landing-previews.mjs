// Runs scripts/render-landing-previews.ts with Vite (TypeScript and the `~/` alias).
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const server = await createServer({
  root,
  configFile: false,
  resolve: { tsconfigPaths: true },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'warn',
})
try {
  const { renderLandingPreviews } = await server.ssrLoadModule('/scripts/render-landing-previews.ts')
  const ids = await renderLandingPreviews(root)
  console.log(`Landing previews: ${ids.join(', ')}`)
} finally {
  await server.close()
}
