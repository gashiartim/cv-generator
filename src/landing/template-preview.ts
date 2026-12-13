import type { TemplateId } from '~/cv'

/** A static image of page 1 of the example CV in one template (made by `pnpm landing:previews`). */
export type TemplatePreview = {
  id: TemplateId
  name: string
  /** The template has a photo position (the photo of the contact details shows only there). */
  showsPhoto: boolean
  src: string
  width: number
  height: number
}
