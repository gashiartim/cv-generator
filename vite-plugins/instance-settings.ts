import type { Plugin, ResolvedConfig } from 'vite'
import { readInstanceSettings, type InstanceSettings } from '../src/utils/instance-settings.ts'

/** The parts of the resolved config that the settings depend on. */
export type InstanceConfig = Pick<ResolvedConfig, 'command' | 'env'>

/**
 * The instance settings for a Vite config, from the same values that Vite
 * gives the app (`.env` files and the environment). Every build (any mode)
 * needs a valid `VITE_SITE_URL`; the dev server uses `LOCAL_SITE_URL` when it
 * is missing. Throws the message of the reader, which names the variable.
 */
export function instanceSettingsFor(config: InstanceConfig): InstanceSettings {
  const result = readInstanceSettings(config.env, { requireSiteUrl: config.command === 'build' })
  if (!result.ok) throw new Error(result.message)
  return result.settings
}

/**
 * Reads the settings when the config is resolved, so a build with no valid
 * `VITE_SITE_URL` stops before it starts. `settings()` gives the result.
 */
export function instanceSettingsPlugin(): Plugin & { settings: () => InstanceSettings } {
  let resolved: InstanceSettings | null = null
  return {
    name: 'craftcv:instance-settings',
    configResolved(config) {
      resolved = instanceSettingsFor(config)
    },
    settings() {
      if (!resolved) throw new Error('The instance settings are read when the Vite config is resolved.')
      return resolved
    },
  }
}
