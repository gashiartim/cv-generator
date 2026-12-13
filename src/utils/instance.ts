import { readInstanceSettings, type InstanceSettings } from '~/utils/instance-settings'

/**
 * The settings of this instance, read from the build settings one time. The
 * one file of the app that reads them from `import.meta.env`; routes pass the
 * values on (`seo.ts` takes them as arguments). A production build with no
 * valid `VITE_SITE_URL` stops in the Vite config (`vite-plugins/site-files.ts`),
 * so `LOCAL_SITE_URL` is used only by the dev server and tests.
 */
export const instanceSettings: InstanceSettings = settingsOrThrow()

function settingsOrThrow(): InstanceSettings {
  const result = readInstanceSettings(import.meta.env, { requireSiteUrl: false })
  if (!result.ok) throw new Error(result.message)
  return result.settings
}
