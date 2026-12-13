import type { Plugin, ResolvedConfig } from 'vite'
import { readInstanceSettings, type InstanceSettings } from '../src/utils/instance-settings.ts'

/**
 * Reads the instance settings (`VITE_SITE_URL`, `VITE_SITE_AUTHOR_NAME`,
 * `VITE_SITE_AUTHOR_URL`) from the same values that Vite gives the app
 * (`.env` files and the environment). A production build stops with a clear
 * message when `VITE_SITE_URL` is missing or not valid; the dev server uses
 * `LOCAL_SITE_URL` when it is missing. `settings()` gives the result after
 * the config is resolved.
 */
export function instanceSettingsPlugin(): Plugin & { settings: () => InstanceSettings } {
  let resolved: InstanceSettings | null = null
  return {
    name: 'craftcv:instance-settings',
    configResolved(config) {
      resolved = readOrThrow(config)
    },
    settings() {
      if (!resolved) throw new Error('The instance settings are read when the Vite config is resolved.')
      return resolved
    },
  }
}

function readOrThrow(config: ResolvedConfig): InstanceSettings {
  const result = readInstanceSettings(config.env, { requireSiteUrl: isProductionBuild(config) })
  if (!result.ok) throw new Error(result.message)
  return result.settings
}

function isProductionBuild(config: ResolvedConfig): boolean {
  return config.command === 'build' && config.isProduction
}
