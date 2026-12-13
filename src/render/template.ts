import type { ComponentType, ReactNode } from 'react'
import type { Bullet, CV, FontPairId, RichText, TemplateId } from '~/cv'
import type { BaseTokens, Theme } from '~/render/theme/theme'

/** The content that a template renders. It changes only the look, never the content. */
export type TemplateContent = Pick<CV, 'contactDetails' | 'sections'>

export type TemplateProps = {
  cv: TemplateContent
  theme: Theme
}

/**
 * A layout that turns a CV into pages. `Pages` returns one or more react-pdf
 * `<Page>` elements; the render function puts them in the `<Document>`.
 * To add a template: write `templates/<id>/` and add it to `templates/registry.ts`.
 */
export interface Template {
  readonly id: TemplateId
  /** The name in the UI, for example "Modern". */
  readonly name: string
  /** Used when the style option font pair is "default". */
  readonly defaultFontPairId: FontPairId
  /** The look at normal density. The style options and the paper size change it (see `resolveTheme`). */
  readonly baseTokens: BaseTokens
  /**
   * True when the template has a photo position: it draws the photo of the
   * contact details when the user shows it. A template without one leaves this
   * out and does not read the photo.
   */
  readonly showsPhoto?: boolean
  readonly Pages: ComponentType<TemplateProps>
}

export type TemplateLookup = (id: TemplateId) => Template

export type EntryLink = { href: string; text: string }

export type EntryHeaderProps = {
  title: string
  subtitle?: string
  /** A formatted date or date range. */
  date?: string
  location?: string
  link?: EntryLink
}

/**
 * The look primitives that a template gives to the section renderers.
 * Section renderers map the data of one section type to these parts, so a
 * template sets the look of all section types without a switch on the type.
 * Parts set only the look: `SectionList` adds the page-break rules around them,
 * and puts all parts of all sections as siblings in one flow (no wrapper per
 * section or entry), because react-pdf keeps an element with its following siblings only.
 */
export interface SectionParts {
  /** The title of a section, for example "Experience". */
  SectionTitle: ComponentType<{ children: string }>
  /** The heading of one entry. Space between entries is the top margin of this part. */
  EntryHeader: ComponentType<EntryHeaderProps>
  Paragraph: ComponentType<{ text: RichText }>
  /** A short secondary line, for example the authors or a grade. */
  Detail: ComponentType<{ children: ReactNode }>
  BulletList: ComponentType<{ bullets: readonly Bullet[] }>
  /** A labelled list on one line, for example a skill group. */
  InlineList: ComponentType<{ label?: string; items: readonly string[] }>
}
