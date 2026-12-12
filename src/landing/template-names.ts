import type { TemplatePreview } from '~/landing/template-preview'

/** The template names as an English list: "Modern and Classic", "Modern, Classic and Sidebar". */
export function templateNames(previews: readonly Pick<TemplatePreview, 'name'>[]): string {
  return new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' }).format(previews.map(({ name }) => name))
}
