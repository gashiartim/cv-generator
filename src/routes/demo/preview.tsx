import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { createCV, createId, updateContactDetails, type CV } from '~/cv'
import { createExampleCV } from '~/examples/example-cv'
import { createLongCV } from '~/examples/long-cv'
import { browserPdfReader, browserRenderer } from '~/preview/browser-adapters'
import { CVPreview } from '~/preview/CVPreview'
import { downloadPdf } from '~/preview/download-pdf'
import { DownloadPdfButton } from '~/preview/DownloadPdfButton'

/**
 * A demo of the PDF Preview with the example CVs, until the new editor (#7)
 * exists. It is not linked from the app.
 */
export const Route = createFileRoute('/demo/preview')({
  head: () => ({
    meta: [{ title: 'Preview demo | CraftCV' }, { name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: PreviewDemo,
})

const NOW = '2026-01-01T00:00:00.000Z'

const EXAMPLES = {
  example: () => createExampleCV({ now: NOW, newId: createId }),
  long: () => createLongCV({ now: NOW, newId: createId }),
  empty: () => createCV({ now: NOW, newId: createId }),
} satisfies Record<string, () => CV>

type ExampleId = keyof typeof EXAMPLES

const EXAMPLE_LABELS: Record<ExampleId, string> = {
  example: 'Example CV',
  long: 'Long CV',
  empty: 'Empty CV',
}

const fieldClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white'

function PreviewDemo() {
  const [exampleId, setExampleId] = useState<ExampleId>('example')
  const [cv, setCV] = useState<CV>(EXAMPLES.example)

  function selectExample(id: ExampleId) {
    setExampleId(id)
    setCV(EXAMPLES[id]())
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 p-4 md:grid-cols-[18rem_1fr]">
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Preview demo</h1>
        <label className="flex flex-col gap-1 text-sm text-slate-700 dark:text-slate-300">
          CV
          <select
            className={fieldClass}
            value={exampleId}
            onChange={(event) => selectExample(event.target.value as ExampleId)}
          >
            {(Object.keys(EXAMPLES) as ExampleId[]).map((id) => (
              <option key={id} value={id}>
                {EXAMPLE_LABELS[id]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-700 dark:text-slate-300">
          Name
          <input
            className={fieldClass}
            value={cv.contactDetails.name}
            onChange={(event) => setCV((current) => updateContactDetails(current, { name: event.target.value }))}
          />
        </label>
        <DownloadPdfButton
          cv={cv}
          renderer={browserRenderer}
          save={downloadPdf}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-900"
        />
      </div>
      <div className="max-w-[48rem]">
        <CVPreview cv={cv} renderer={browserRenderer} reader={browserPdfReader} />
      </div>
    </div>
  )
}
