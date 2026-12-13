// @vitest-environment happy-dom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW, testServices } from '~/app/testing/test-services'
import { createCV } from '~/cv'
import { ReturningUserRedirect } from '~/cv-list'
import { OpenCV } from '~/editor/session/OpenCV'

afterEach(cleanup)

/**
 * Some browsers (Firefox) show a permission prompt for persistent storage. A
 * first visit (the landing page) must not ask; the editor asks after the user
 * has created or opened a CV.
 */
describe('the request for persistent storage', () => {
  it('is not made by the returning-user check of the landing page', async () => {
    const services = testServices()
    const onReturning = vi.fn()
    render(
      <AppServicesProvider services={services}>
        <ReturningUserRedirect onReturning={onReturning} />
      </AppServicesProvider>,
    )
    // Let the list read finish.
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(onReturning).not.toHaveBeenCalled()
    expect(services.requestPersistentStorage).not.toHaveBeenCalled()
  })

  it('is made when the editor opens a CV', async () => {
    const services = testServices()
    const cv = createCV({ now: TEST_NOW, locale: 'en-GB', newId: services.newId })
    await services.repository.save(cv)
    render(
      <AppServicesProvider services={services}>
        <AppFeedback>
          <OpenCV cvId={cv.id} notFound={<p>Not found</p>} />
        </AppFeedback>
      </AppServicesProvider>,
    )
    await waitFor(() => expect(services.requestPersistentStorage).toHaveBeenCalledOnce())
  })

  it('is not made when the CV to open does not exist', async () => {
    const services = testServices()
    render(
      <AppServicesProvider services={services}>
        <OpenCV cvId="missing" notFound={<p>Not found</p>} />
      </AppServicesProvider>,
    )
    await screen.findByText('Not found')
    expect(services.requestPersistentStorage).not.toHaveBeenCalled()
  })
})
