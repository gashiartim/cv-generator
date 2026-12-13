import { describe, expect, it } from 'vitest'
import { instanceSettingsFor, instanceSettingsPlugin, type InstanceConfig } from './instance-settings.ts'

function config(command: InstanceConfig['command'], env: Record<string, string>, mode = 'production'): InstanceConfig {
  return { command, env: { MODE: mode, ...env } }
}

describe('instanceSettingsFor', () => {
  it.each(['production', 'development', 'staging'])('stops a build in %s mode when VITE_SITE_URL is missing', (mode) => {
    expect(() => instanceSettingsFor(config('build', {}, mode))).toThrow('VITE_SITE_URL is not set')
  })

  it('stops a build when VITE_SITE_URL is not valid', () => {
    expect(() => instanceSettingsFor(config('build', { VITE_SITE_URL: 'cv.example.org' }))).toThrow('VITE_SITE_URL is not valid')
  })

  it('gives the settings of a build with a valid value', () => {
    expect(instanceSettingsFor(config('build', { VITE_SITE_URL: 'https://cv.example.org/' }))).toEqual({
      siteUrl: 'https://cv.example.org',
      author: null,
    })
  })

  it('needs no value on the dev server', () => {
    expect(instanceSettingsFor(config('serve', {}, 'development')).siteUrl).toBe('http://localhost:3000')
  })
})

describe('instanceSettingsPlugin', () => {
  type ConfigResolved = (config: InstanceConfig) => void

  it('reads the settings when the config is resolved', () => {
    const plugin = instanceSettingsPlugin()
    expect(() => plugin.settings()).toThrow()
    ;(plugin.configResolved as ConfigResolved)(config('build', { VITE_SITE_URL: 'https://cv.example.org' }))
    expect(plugin.settings().siteUrl).toBe('https://cv.example.org')
  })

  it('stops a build with no value, in any mode', () => {
    const plugin = instanceSettingsPlugin()
    expect(() => (plugin.configResolved as ConfigResolved)(config('build', {}, 'development'))).toThrow('VITE_SITE_URL')
  })
})
