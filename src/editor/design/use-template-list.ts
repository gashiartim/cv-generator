import { DEFAULT_TEMPLATE_ID, type TemplateId } from '~/cv'
import { useTemplateServices } from '~/app/app-services'
import type { TemplateSummary } from '~/render'
import { useAsync, type AsyncState } from '~/ui/use-async'

/** The templates that the user can select, from the template catalog service. */
export function useTemplateList(): AsyncState<readonly TemplateSummary[]> {
  const { templates } = useTemplateServices()
  return useAsync(() => templates.list(), [templates])
}

/** The template that renders for this id: an unknown id renders the default template. */
export function renderedTemplate(list: readonly TemplateSummary[], id: TemplateId): TemplateSummary | undefined {
  return list.find((template) => template.id === id) ?? list.find((template) => template.id === DEFAULT_TEMPLATE_ID)
}
