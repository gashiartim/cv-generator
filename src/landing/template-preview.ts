import type { TemplateId } from '~/cv'

/** A static image of page 1 of the example CV in one template (made by `pnpm landing:previews`). */
export type TemplatePreview = {
  id: TemplateId
  name: string
  src: string
  width: number
  height: number
}
