// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadBackupFile, downloadPdf } from '~/app/browser-download'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

function spyDownload() {
  const blobs: Blob[] = []
  vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
    blobs.push(blob as Blob)
    return `blob:${blobs.length}`
  })
  const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
  const clicks: Array<{ href: string; download: string }> = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    clicks.push({ href: this.getAttribute('href') ?? '', download: this.download })
  })
  return { blobs, clicks, revoke }
}

describe('the browser download (one function for each file)', () => {
  it('gives the PDF as a download with its file name, then frees the URL', async () => {
    vi.useFakeTimers()
    const { blobs, clicks, revoke } = spyDownload()
    downloadPdf(new Uint8Array([37, 80, 68, 70]), 'Jane-Doe.pdf')
    expect(clicks).toEqual([{ href: 'blob:1', download: 'Jane-Doe.pdf' }])
    expect(blobs[0]?.type).toBe('application/pdf')
    expect(revoke).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1000)
    expect(revoke).toHaveBeenCalledWith('blob:1')
  })

  it('gives the Backup file as a JSON download', async () => {
    const { blobs, clicks } = spyDownload()
    downloadBackupFile('{"schemaVersion":3}', 'CV-backup-2026-04-01.json')
    expect(clicks).toEqual([{ href: 'blob:1', download: 'CV-backup-2026-04-01.json' }])
    expect(blobs[0]?.type).toBe('application/json')
    expect(await blobs[0]?.text()).toBe('{"schemaVersion":3}')
  })
})
