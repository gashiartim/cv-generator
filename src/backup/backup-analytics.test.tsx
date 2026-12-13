// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AnalyticsProvider, type Analytics } from '~/app/analytics'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider, type AppServices } from '~/app/app-services'
import { testServices } from '~/app/testing/test-services'
import { createBackupFile } from '~/backup'
import { createCV, touchCV, type CV } from '~/cv'
import { cvListExtensions, startChoiceExtensions } from '~/composition'
import { CVListScreen, StartScreen, type CVLinkProps, type LinkProps } from '~/cv-list'
import { sequentialIds } from '~/cv/testing/test-helpers'

afterEach(cleanup)

const CVLink = ({ cvId, ...props }: CVLinkProps) => <a href={`/editor/${cvId}`} {...props} />
const NewCVLink = (props: LinkProps) => <a href="/cvs/new" {...props} />
const CVListLink = (props: LinkProps) => <a href="/cvs" {...props} />
const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 0))))

function savedCV(name: string): CV {
  return touchCV(createCV({ now: '2026-01-01T10:00:00.000Z', newId: sequentialIds(name), name }), '2026-03-01T10:00:00.000Z')
}

function setup(services: AppServices, children: ReactNode) {
  const event = vi.fn<Analytics['event']>()
  render(
    <AnalyticsProvider analytics={{ pageView: () => undefined, event }}>
      <AppServicesProvider services={services}>
        <AppFeedback>{children}</AppFeedback>
      </AppServicesProvider>
    </AnalyticsProvider>,
  )
  return event
}

async function chooseFiles(label: string, files: File[]) {
  fireEvent.change(screen.getByLabelText(label), { target: { files } })
  await settle()
  await settle()
}

describe('the analytics events of Backup files (only the fixed name)', () => {
  it('counts backup-exported one time for each export', async () => {
    const services = testServices()
    await services.repository.save(savedCV('Frontend'))
    const event = setup(services, <CVListScreen CVLink={CVLink} NewCVLink={NewCVLink} extensions={cvListExtensions} />)
    await settle()
    fireEvent.click(within(screen.getByRole('article', { name: 'Frontend' })).getByRole('button', { name: 'Export backup file of Frontend' }))
    await settle()
    await settle()
    expect(event.mock.calls).toEqual([['backup-exported']])
  })

  it('counts backup-imported for each imported CV, not for a file that is not imported', async () => {
    const services = testServices()
    const event = setup(services, <CVListScreen CVLink={CVLink} NewCVLink={NewCVLink} extensions={cvListExtensions} />)
    await settle()
    await chooseFiles('Backup files to import', [
      new File([createBackupFile(savedCV('A'), '2026-03-01T10:00:00.000Z', '2026-03-01').text], 'a.json', { type: 'application/json' }),
      new File(['{ not json'], 'broken.json', { type: 'application/json' }),
    ])
    expect(event.mock.calls).toEqual([['backup-imported']])
  })

  it('counts backup-imported when the start screen starts from a Backup file', async () => {
    const services = testServices()
    const event = setup(services, <StartScreen onCreated={() => undefined} CVListLink={CVListLink} moreChoices={startChoiceExtensions} />)
    await settle()
    await chooseFiles('Backup file to start from', [
      new File([createBackupFile(savedCV('B'), '2026-03-01T10:00:00.000Z', '2026-03-01').text], 'b.json', { type: 'application/json' }),
    ])
    expect(event.mock.calls).toEqual([['backup-imported']])
  })
})
