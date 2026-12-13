// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider, type AppServices } from '~/app/app-services'
import { TEST_NOW, testServices } from '~/app/testing/test-services'
import { createBackupFile, ImportSummary, type ImportOutcome } from '~/backup'
import { createCV, touchCV, type CV } from '~/cv'
import { cvListExtensions, editorHeaderActions, startChoiceExtensions } from '~/composition'
import { CVListScreen, StartScreen, type CVLinkProps, type LinkProps } from '~/cv-list'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { EditorSession, HeaderActionsProvider } from '~/editor'
import { createLocalCalendar } from '~/session-ports'

afterEach(cleanup)

const CVLink = ({ cvId, ...props }: CVLinkProps) => <a href={`/editor/${cvId}`} {...props} />
const NewCVLink = (props: LinkProps) => <a href="/cvs/new" {...props} />
const CVListLink = (props: LinkProps) => <a href="/cvs" {...props} />

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 0))))

const CHANGED = '2026-03-01T10:00:00.000Z'

function savedCV(name: string, prefix = name): CV {
  return touchCV(createCV({ now: '2026-01-01T10:00:00.000Z', newId: sequentialIds(prefix), name }), CHANGED)
}

function jsonFile(name: string, text: string, type = 'application/json') {
  return new File([text], name, { type })
}

function withServices(services: AppServices, children: ReactNode) {
  return (
    <AppServicesProvider services={services}>
      <AppFeedback>{children}</AppFeedback>
    </AppServicesProvider>
  )
}

async function chooseFiles(label: string, files: File[]) {
  fireEvent.change(screen.getByLabelText(label), { target: { files } })
  await settle()
  await settle()
}

const announced = () => screen.getAllByRole('status').map((region) => region.textContent).join(' ')

describe('the import summary', () => {
  const outcomes: ImportOutcome[] = [
    { fileName: 'jane.json', status: 'imported', cv: savedCV('Jane – Frontend') },
    { fileName: 'notes.txt', status: 'skipped', reason: 'wrong-type' },
  ]

  const imported: ImportOutcome = { fileName: 'jane.json', status: 'imported', cv: savedCV('Jane – Frontend') }
  const skipped: ImportOutcome = { fileName: 'notes.txt', status: 'skipped', reason: 'wrong-type' }

  it.each([
    ['all imported: success (green)', [imported], 'success', '1 CV imported.', 'bg-emerald-50', 'lucide-circle-check'],
    ['some imported: warning (amber) with both counts', [imported, skipped], 'partial', '1 CV imported. 1 file not imported.', 'bg-amber-50', 'lucide-triangle-alert'],
    ['none imported: error (red)', [skipped], 'failed', '1 file not imported.', 'bg-red-50', 'lucide-circle-x'],
  ] as const)('%s', (_name, list, tone, title, background, icon) => {
    render(<ImportSummary outcomes={list} onClose={() => undefined} />)
    const summary = screen.getByRole('region', { name: title })
    expect(summary.dataset.tone).toBe(tone)
    expect(summary.className).toContain(background)
    // Not by colour only: the title says the counts, and the icon of the state differs.
    expect(within(summary).getByRole('heading').textContent).toBe(title)
    expect(summary.firstElementChild?.getAttribute('class')).toContain(icon)
  })

  it('shows the count and one line per file with the reason', () => {
    render(<ImportSummary outcomes={outcomes} onClose={() => undefined} />)
    const summary = screen.getByRole('region', { name: '1 CV imported. 1 file not imported.' })
    expect(within(summary).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'jane.json: imported as “Jane – Frontend”.',
      'notes.txt is not a JSON file. A Backup file of CraftCV ends in .json.',
    ])
  })

  it('closes with the button and with Escape', () => {
    const onClose = vi.fn()
    render(<ImportSummary outcomes={outcomes} onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: 'Close the import result' }))
    fireEvent.keyDown(screen.getByRole('region'), { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})

describe('Backup files in the CV list', () => {
  async function setupList(cvs: CV[], overrides: Partial<AppServices> = {}) {
    const services = testServices(overrides)
    for (const cv of cvs) await services.repository.save(cv)
    render(withServices(services, <CVListScreen CVLink={CVLink} NewCVLink={NewCVLink} extensions={cvListExtensions} />))
    await settle()
    return services
  }

  it('exports one CV from its card, stores the backup time and removes the reminder', async () => {
    const cv = savedCV('Frontend')
    const services = await setupList([cv])
    const card = screen.getByRole('article', { name: 'Frontend' })
    expect(within(card).getByText('No backup file yet.')).toBeTruthy()

    fireEvent.click(within(card).getByRole('button', { name: 'Export backup file of Frontend' }))
    await settle()
    await settle()

    expect(services.saveBackupFile).toHaveBeenCalledWith(
      createBackupFile(cv, TEST_NOW, TEST_NOW.slice(0, 10)).text,
      'Frontend-backup-2026-04-01.json',
    )
    expect((await services.repository.get(cv.id))?.lastBackupAt).toBe(TEST_NOW)
    expect(within(screen.getByRole('article', { name: 'Frontend' })).queryByText('No backup file yet.')).toBeNull()
    expect(announced()).toContain('Backup file saved: Frontend-backup-2026-04-01.json')
  })

  it.each([
    // Tokyo (UTC+9): 15:00Z is 00:00 of the next day there.
    ['east of UTC, just before local midnight', 'Asia/Tokyo', '2026-04-01T14:59:00.000Z', 'Frontend-backup-2026-04-01.json'],
    ['east of UTC, just after local midnight', 'Asia/Tokyo', '2026-04-01T15:01:00.000Z', 'Frontend-backup-2026-04-02.json'],
    // Los Angeles (UTC-7 in April): 07:00Z is 00:00 there, so the UTC date is a day ahead before it.
    ['west of UTC, just before local midnight', 'America/Los_Angeles', '2026-04-02T06:59:00.000Z', 'Frontend-backup-2026-04-01.json'],
    ['west of UTC, just after local midnight', 'America/Los_Angeles', '2026-04-02T07:01:00.000Z', 'Frontend-backup-2026-04-02.json'],
  ])('names the Backup file with the local date of the user (%s)', async (_name, zone, now, fileName) => {
    const services = await setupList([savedCV('Frontend')], { clock: { now: () => now }, calendar: createLocalCalendar(zone) })
    fireEvent.click(screen.getByRole('button', { name: 'Export backup file of Frontend' }))
    await settle()

    expect(services.saveBackupFile).toHaveBeenCalledWith(expect.any(String), fileName)
  })

  it('shows the reminder only on a CV with changes after its last export; the user can hide it', async () => {
    const backedUp = { ...savedCV('Saved'), lastBackupAt: CHANGED }
    const changed = { ...savedCV('Changed'), lastBackupAt: '2026-02-01T10:00:00.000Z' }
    await setupList([backedUp, changed])
    expect(within(screen.getByRole('article', { name: 'Saved' })).queryByText(/backup file/)).toBeNull()
    const card = screen.getByRole('article', { name: 'Changed' })
    expect(within(card).getByText('Changed after the last backup file.')).toBeTruthy()

    fireEvent.click(within(card).getByRole('button', { name: 'Hide the backup reminder of Changed' }))
    expect(within(card).queryByText('Changed after the last backup file.')).toBeNull()
    expect(document.activeElement).toBe(within(card).getByRole('button', { name: 'Export backup file of Changed' }))
  })

  it('imports files as new CVs, never replaces one, and announces the result', async () => {
    const existing = savedCV('Existing')
    const services = await setupList([existing])
    const backup = createBackupFile(existing, CHANGED, CHANGED.slice(0, 10))

    await chooseFiles('Backup files to import', [
      jsonFile('existing.json', backup.text),
      jsonFile('broken.json', '{ not json'),
    ])

    expect(announced()).toContain('1 CV imported. 1 file not imported.')
    const summary = screen.getByRole('region', { name: '1 CV imported. 1 file not imported.' })
    expect(within(summary).getByText('existing.json: imported as “Existing (imported)”.')).toBeTruthy()
    expect(within(summary).getByText('broken.json is not a Backup file of CraftCV.')).toBeTruthy()
    expect(await services.repository.get(existing.id)).toEqual(existing)
    expect(screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent)).toEqual([
      'Existing (imported)',
      'Existing',
    ])

    fireEvent.click(screen.getByRole('button', { name: 'Close the import result' }))
    expect(screen.queryByRole('region')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Import backup file' }))
  })

  it('offers the import also when the list is empty', async () => {
    await setupList([])
    expect(screen.getByRole('button', { name: 'Import backup file' })).toBeTruthy()
  })
})

describe('the Backup file choice of the start screen', () => {
  async function setupStart(cvs: CV[] = []) {
    const services = testServices()
    for (const cv of cvs) await services.repository.save(cv)
    const created: string[] = []
    render(withServices(services, <StartScreen onCreated={(id) => created.push(id)} CVListLink={CVListLink} moreChoices={startChoiceExtensions} />))
    await settle()
    return { services, created }
  }

  it('starts from a Backup file and opens the new CV', async () => {
    const cv = savedCV('From file')
    const { services, created } = await setupStart()
    expect(screen.getByRole('button', { name: /Backup file/ })).toBeTruthy()
    await chooseFiles('Backup file to start from', [jsonFile('cv.json', createBackupFile(cv, CHANGED, CHANGED.slice(0, 10)).text)])
    expect(created).toEqual([cv.id])
    expect((await services.repository.get(cv.id))?.name).toBe('From file')
  })

  it('makes a copy when the CV of the file is already saved', async () => {
    const cv = savedCV('Mine')
    const { services, created } = await setupStart([cv])
    await chooseFiles('Backup file to start from', [jsonFile('cv.json', createBackupFile(cv, CHANGED, CHANGED.slice(0, 10)).text)])
    expect(created).toHaveLength(1)
    expect(created[0]).not.toBe(cv.id)
    expect(await services.repository.get(cv.id)).toEqual(cv)
  })

  it('another tab stores the same file first (a race): this tab gets a copy, not a failure', async () => {
    const cv = savedCV('Raced')
    const { services, created } = await setupStart()
    const create = services.repository.create.bind(services.repository)
    let raced = false
    services.repository.create = async (candidate) => {
      // The other tab stores the CV of the file between this tab's read of the file and its insert.
      if (!raced) {
        raced = true
        await create({ ...cv, updatedAt: TEST_NOW, lastBackupAt: TEST_NOW })
      }
      return create(candidate)
    }
    await chooseFiles('Backup file to start from', [jsonFile('cv.json', createBackupFile(cv, CHANGED, CHANGED.slice(0, 10)).text)])
    expect(screen.queryByRole('alert')).toBeNull()
    expect(created).toHaveLength(1)
    expect(created[0]).not.toBe(cv.id)
    expect((await services.repository.get(created[0]!))?.name).toBe('Raced (imported)')
  })

  it('gives a clear message for a file that is not a Backup file, and changes nothing', async () => {
    const { services, created } = await setupStart()
    await chooseFiles('Backup file to start from', [jsonFile('package.json', '{"name": "x"}')])
    expect(screen.getByRole('alert').textContent).toBe('package.json is not a Backup file of CraftCV.')
    expect(created).toEqual([])
    expect(await services.repository.list()).toEqual([])
  })
})

describe('the export in the editor', () => {
  it('saves first, exports the stored CV and stores the backup time', async () => {
    const services = testServices()
    const cv = createCV({ now: TEST_NOW, locale: 'en-GB', newId: services.newId, name: 'Editor CV' })
    await services.repository.save(cv)
    render(
      withServices(
        services,
        <HeaderActionsProvider actions={editorHeaderActions}>
          <EditorSession cv={cv} />
        </HeaderActionsProvider>,
      ),
    )
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jane Doe' } })

    fireEvent.click(screen.getByRole('button', { name: 'Export backup file' }))
    await settle()
    await settle()

    const stored = await services.repository.get(cv.id)
    expect(stored?.contactDetails.name).toBe('Jane Doe')
    expect(stored?.lastBackupAt).toBe(TEST_NOW)
    const [text, fileName] = vi.mocked(services.saveBackupFile).mock.calls[0]!
    expect(fileName).toBe('Editor-CV-backup-2026-04-01.json')
    expect(JSON.parse(text).contactDetails.name).toBe('Jane Doe')
  })
})
