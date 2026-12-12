import { describe, expect, it, vi } from 'vitest'
import { noAnalytics } from '~/app/analytics'
import { selectAnalytics } from '~/app/browser-analytics'
import { createUmamiScriptLoader, type UmamiScriptHost } from '~/app/browser-umami-script'
import { hasPrivacySignal } from '~/app/privacy-signal'
import { createUmamiAnalytics, readUmamiSettings, type UmamiLoader, type UmamiTrack } from '~/app/umami-analytics'

const SETTINGS = { src: 'https://stats.example.test/script.js', websiteId: 'b59e9c65-ae32-47f1-8400-119fcf4861c4' }
const ENV = { VITE_UMAMI_SRC: SETTINGS.src, VITE_UMAMI_WEBSITE_ID: SETTINGS.websiteId }
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('the Umami settings', () => {
  it('turn analytics on only when both values are present', () => {
    expect(readUmamiSettings(ENV)).toEqual(SETTINGS)
    expect(readUmamiSettings({})).toBeNull()
    expect(readUmamiSettings({ VITE_UMAMI_SRC: SETTINGS.src })).toBeNull()
    expect(readUmamiSettings({ VITE_UMAMI_WEBSITE_ID: SETTINGS.websiteId })).toBeNull()
    expect(readUmamiSettings({ VITE_UMAMI_SRC: ' ', VITE_UMAMI_WEBSITE_ID: SETTINGS.websiteId })).toBeNull()
    expect(readUmamiSettings({ VITE_UMAMI_SRC: SETTINGS.src, VITE_UMAMI_WEBSITE_ID: '' })).toBeNull()
  })

  it('give the no-op when a value is missing: nothing loads and no request is made', async () => {
    const load = vi.fn<UmamiLoader>()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    for (const env of [{}, { VITE_UMAMI_SRC: SETTINGS.src }, { VITE_UMAMI_WEBSITE_ID: SETTINGS.websiteId }]) {
      const analytics = selectAnalytics(env, load, () => 'craftcv.test')
      expect(analytics).toBe(noAnalytics)
      analytics.pageView('landing')
      analytics.event('pdf-exported')
    }
    await flush()
    expect(load).not.toHaveBeenCalled()
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })
})

describe('the Umami analytics', () => {
  function setup(track: UmamiTrack | null = vi.fn<UmamiTrack>()) {
    const load = vi.fn<UmamiLoader>(async () => track)
    const analytics = createUmamiAnalytics({ settings: SETTINGS, hostname: () => 'craftcv.test', load })
    return { analytics, load, track }
  }

  it('sends only the website id, the host name and the fixed page path or event name', async () => {
    const { analytics, track } = setup()
    analytics.pageView('editor')
    analytics.event('pdf-exported')
    await flush()
    expect(vi.mocked(track!).mock.calls).toEqual([
      [{ website: SETTINGS.websiteId, hostname: 'craftcv.test', url: '/editor' }],
      [{ website: SETTINGS.websiteId, hostname: 'craftcv.test', name: 'pdf-exported' }],
    ])
  })

  it('loads the tracker one time, on the first call, and keeps the calls made while it loads', async () => {
    const { analytics, load, track } = setup()
    expect(load).not.toHaveBeenCalled()
    analytics.pageView('landing')
    analytics.pageView('cv-list')
    await flush()
    analytics.event('cv-created')
    expect(load).toHaveBeenCalledTimes(1)
    expect(vi.mocked(track!).mock.calls.map(([payload]) => ('url' in payload ? payload.url : payload.name))).toEqual([
      '/landing',
      '/cv-list',
      'cv-created',
    ])
  })

  it('drops the calls and tries no more when the tracker does not load', async () => {
    const { analytics, load } = setup(null)
    analytics.pageView('landing')
    await flush()
    analytics.event('pdf-exported')
    await flush()
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('never throws: a load that rejects or a tracker that throws counts nothing', async () => {
    const throwing = createUmamiAnalytics({
      settings: SETTINGS,
      hostname: () => 'craftcv.test',
      load: async () => () => {
        throw new Error('blocked')
      },
    })
    const rejecting = createUmamiAnalytics({ settings: SETTINGS, hostname: () => 'x', load: () => Promise.reject(new Error('x')) })
    expect(() => {
      throwing.pageView('landing')
      rejecting.pageView('landing')
    }).not.toThrow()
    await flush()
    expect(() => throwing.event('cv-created')).not.toThrow()
  })
})

describe('the privacy signals', () => {
  it('are Do Not Track and Global Privacy Control', () => {
    expect(hasPrivacySignal({ doNotTrack: '1' })).toBe(true)
    expect(hasPrivacySignal({ doNotTrack: 'yes' })).toBe(true)
    expect(hasPrivacySignal({ globalPrivacyControl: true })).toBe(true)
    expect(hasPrivacySignal({ doNotTrack: '0', globalPrivacyControl: false })).toBe(false)
    expect(hasPrivacySignal({ doNotTrack: null })).toBe(false)
    expect(hasPrivacySignal(undefined)).toBe(false)
  })
})

describe('the tracker script loader', () => {
  type FakeScript = {
    attributes: Record<string, string>
    async: boolean
    src: string
    referrerPolicy: string
    listeners: Record<string, () => void>
    removed: boolean
    setAttribute(name: string, value: string): void
    addEventListener(type: string, listener: () => void): void
    remove(): void
  }

  function fakeHost(navigator: UmamiScriptHost['navigator'] = {}) {
    const appended: FakeScript[] = []
    const window: UmamiScriptHost['window'] = {}
    const host = {
      document: {
        createElement: () =>
          ({
            attributes: {},
            async: false,
            src: '',
            referrerPolicy: '',
            listeners: {},
            removed: false,
            setAttribute(name: string, value: string) {
              this.attributes[name] = value
            },
            addEventListener(type: string, listener: () => void) {
              this.listeners[type] = listener
            },
            remove() {
              this.removed = true
            },
          }) as FakeScript as unknown as HTMLScriptElement,
        head: { append: (node: Node) => void appended.push(node as unknown as FakeScript) },
      },
      window,
      navigator,
    }
    return { host, appended, window }
  }

  it('adds one async script with auto tracking off and the Do Not Track check on, and no referrer', async () => {
    const { host, appended, window } = fakeHost()
    const loading = createUmamiScriptLoader(() => host)(SETTINGS)
    expect(appended).toHaveLength(1)
    const [script] = appended
    expect(script!.src).toBe(SETTINGS.src)
    expect(script!.async).toBe(true)
    expect(script!.referrerPolicy).toBe('no-referrer')
    expect(script!.attributes).toEqual({
      'data-website-id': SETTINGS.websiteId,
      'data-auto-track': 'false',
      'data-do-not-track': 'true',
    })
    const track = vi.fn()
    window.umami = { track }
    script!.listeners.load!()
    const loaded = await loading
    loaded?.({ website: SETTINGS.websiteId, hostname: 'h', url: '/landing' })
    expect(track).toHaveBeenCalledTimes(1)
  })

  it('gives null and removes the script when it fails to load', async () => {
    const { host, appended } = fakeHost()
    const loading = createUmamiScriptLoader(() => host)(SETTINGS)
    appended[0]!.listeners.error!()
    expect(await loading).toBeNull()
    expect(appended[0]!.removed).toBe(true)
  })

  it('adds no script when the browser sends a privacy signal', async () => {
    for (const signals of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
      const { host, appended } = fakeHost(signals)
      expect(await createUmamiScriptLoader(() => host)(SETTINGS)).toBeNull()
      expect(appended).toHaveLength(0)
    }
  })
})
