import { DEFAULT_TEMPLATE_ID, type TemplateId } from '~/cv'
import type { Template } from '~/render/template'
import { classicTemplate } from '~/render/templates/classic/classic-template'
import { modernTemplate } from '~/render/templates/modern/modern-template'
import { sidebarTemplate } from '~/render/templates/sidebar/sidebar-template'

/**
 * All templates. To add a template: write `templates/<id>/` with a `Template`
 * and add it here. Nothing else changes.
 */
export const templates: readonly Template[] = [modernTemplate, classicTemplate, sidebarTemplate]

const templatesById = new Map(templates.map((template) => [template.id, template]))

/** The template with this id. An unknown id gives the default template, so a CV always renders. */
export function getTemplate(id: TemplateId): Template {
  const template = templatesById.get(id) ?? templatesById.get(DEFAULT_TEMPLATE_ID)
  if (!template) throw new Error(`The default template "${DEFAULT_TEMPLATE_ID}" is not registered`)
  return template
}
