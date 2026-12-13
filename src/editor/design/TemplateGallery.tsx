import { Check } from 'lucide-react'
import { useId, useMemo } from 'react'
import { useDocumentServices } from '~/app/app-services'
import type { CV, TemplateId } from '~/cv'
import { legendClass, choiceCardClass } from '~/editor/design/choice-styles'
import { createGalleryExample, gallerySource, hasOwnContent, inTemplate } from '~/editor/design/gallery-cv'
import { useDesignActions } from '~/editor/design/use-design-actions'
import { renderedTemplate, useTemplateList } from '~/editor/design/use-template-list'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { createTaskQueue, TemplateThumbnail, type PdfReader, type TaskQueue } from '~/preview'
import type { CVRenderer, TemplateSummary } from '~/render'
import { descriptionClass } from '~/ui/styles'

/**
 * The CV for the thumbnails. It changes only when the content, the style options
 * or the paper size change, not when the user selects another template.
 */
function useGallerySource(): { source: CV; ownContent: boolean } {
  const cv = useCVSelector((current) => current)
  const contactDetails = useCVSelector((current) => current.contactDetails)
  const sections = useCVSelector((current) => current.sections)
  const styleOptions = useCVSelector((current) => current.styleOptions)
  const paperSize = useCVSelector((current) => current.paperSize)
  const createdAt = useCVSelector((current) => current.createdAt)
  const example = useMemo(() => createGalleryExample(createdAt), [createdAt])
  return useMemo(
    () => ({ source: gallerySource(cv, example), ownContent: hasOwnContent(cv) }),
    // `cv` changes with each edit; the thumbnails depend on these parts only.
    [contactDetails, sections, styleOptions, paperSize, example],
  )
}

type TemplateOptionProps = {
  template: TemplateSummary
  name: string
  checked: boolean
  source: CV
  renderer: CVRenderer
  reader: PdfReader
  queue: TaskQueue
  onSelect: (id: TemplateId) => void
}

function TemplateOption({ template, name, checked, source, renderer, reader, queue, onSelect }: TemplateOptionProps) {
  const cv = useMemo(() => inTemplate(source, template.id), [source, template.id])
  const labelId = useId()
  return (
    <label className={`${choiceCardClass} overflow-hidden`}>
      <input
        type="radio"
        name={name}
        value={template.id}
        checked={checked}
        onChange={() => onSelect(template.id)}
        aria-labelledby={labelId}
        className="sr-only"
      />
      <span className="block border-b border-slate-200 dark:border-slate-700">
        <TemplateThumbnail cv={cv} renderer={renderer} reader={reader} queue={queue} />
      </span>
      <span className="flex min-h-10 items-center justify-between gap-2 px-3 py-2">
        <span id={labelId} className="text-sm font-semibold text-slate-900 dark:text-white">
          {template.name}
        </span>
        {checked ? (
          <span aria-hidden className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-300">
            <Check aria-hidden className="size-4" />
            Selected
          </span>
        ) : null}
      </span>
    </label>
  )
}

/**
 * The template gallery: a radio group with a thumbnail of page 1 for each
 * template in the registry, made from the user's own CV. Arrow keys select.
 */
export function TemplateGallery() {
  const list = useTemplateList()
  const templateId = useCVSelector((cv) => cv.templateId)
  const { source, ownContent } = useGallerySource()
  const { renderer, reader } = useDocumentServices()
  // One render at a time for all thumbnails.
  const queue = useMemo(() => createTaskQueue(), [])
  const { selectTemplate } = useDesignActions()
  const name = useId()
  const descriptionId = `${name}-description`

  return (
    <fieldset aria-describedby={descriptionId}>
      <legend className={legendClass}>Template</legend>
      <p id={descriptionId} className={`mb-3 ${descriptionClass}`}>
        {ownContent
          ? 'Each picture shows the first page of your CV. A template changes only the look, never the content.'
          : 'Each picture shows an example CV until you add your own content. A template changes only the look.'}
      </p>
      {list.status === 'loading' ? (
        <p role="status" className="text-sm text-slate-600 dark:text-slate-300">
          Loading templates…
        </p>
      ) : list.status === 'failed' ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          The templates could not be loaded. Reload the page to try again.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {list.value.map((template) => (
            <TemplateOption
              key={template.id}
              template={template}
              name={name}
              checked={renderedTemplate(list.value, templateId)?.id === template.id}
              source={source}
              renderer={renderer}
              reader={reader}
              queue={queue}
              onSelect={selectTemplate}
            />
          ))}
        </div>
      )}
    </fieldset>
  )
}
