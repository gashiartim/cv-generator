// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import {
  AnalyticsProvider,
  analyticsEvents,
  noAnalytics,
  PageView,
  type Analytics,
  type AnalyticsEvent,
} from '~/app/analytics'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW, testServices } from '~/app/testing/test-services'
import { createCV } from '~/cv'
import { EditorSession } from '~/editor/session/EditorSession'

afterEach(cleanup)

function recordingAnalytics() {
  return { pageView: vi.fn<Analytics['pageView']>(), event: vi.fn<Analytics['event']>() }
}

describe('analytics', () => {
  it('counts one page view when a screen mounts', () => {
    const analytics = recordingAnalytics()
    render(
      <AnalyticsProvider analytics={analytics}>
        <PageView page="landing" />
      </AnalyticsProvider>,
    )
    expect(analytics.pageView).toHaveBeenCalledExactlyOnceWith('landing')
  })

  it('uses the no-op implementation when no provider is mounted', () => {
    expect(() => render(<PageView page="editor" />)).not.toThrow()
  })

  it('has a no-op implementation that returns nothing', () => {
    expect(noAnalytics.pageView('cv-list')).toBeUndefined()
    expect(noAnalytics.event('pdf-exported')).toBeUndefined()
  })

  it('takes only names from the fixed lists: no free text and no CV data (checked by the type check)', () => {
    expectTypeOf<AnalyticsEvent>().toEqualTypeOf<(typeof analyticsEvents)[number]>()
    expectTypeOf<Analytics['event']>().parameters.toEqualTypeOf<[AnalyticsEvent]>()
    const typeChecks = (analytics: Analytics, text: string, cv: { name: string }) => {
      // @ts-expect-error A string that is not in the list is refused.
      analytics.event(text)
      // @ts-expect-error CV data is refused.
      analytics.event(cv)
      // @ts-expect-error An event takes no second argument (no payload).
      analytics.event('pdf-exported', { name: cv.name })
      // @ts-expect-error A page view takes a screen name, not a URL.
      analytics.pageView('/editor/123')
    }
    expect(typeChecks).toBeTypeOf('function')
  })

  it('counts "pdf-exported" after the editor gives the PDF to the user, with no other data', async () => {
    const analytics = recordingAnalytics()
    const services = testServices()
    const cv = createCV({ now: TEST_NOW, locale: 'en-GB', newId: services.newId })
    await services.repository.save(cv)
    render(
      <AnalyticsProvider analytics={analytics}>
        <AppServicesProvider services={services}>
          <AppFeedback>
            <EditorSession cv={cv} />
          </AppFeedback>
        </AppServicesProvider>
      </AnalyticsProvider>,
    )
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Download PDF' })))
    expect(services.savePdf).toHaveBeenCalledOnce()
    expect(analytics.event).toHaveBeenCalledExactlyOnceWith('pdf-exported')
  })
})
