import { sectionDefinitions, type SectionType } from '~/cv'

/** How the "Add a section" panel offers one section type. */
export type SectionAddOption = {
  /** The CV can have more than one section of this type. */
  repeatable: boolean
  /** The user gives the title when adding (else the section gets the default title). */
  asksForTitle: boolean
}

const DEFAULT_OPTION: SectionAddOption = { repeatable: false, asksForTitle: false }

/**
 * The types that differ from the default. A typed section (Summary,
 * Experience, ...) is in a CV at most one time; its title can change, and a
 * custom section holds any other content (volunteering, awards, courses), so
 * the user can add many of them, each with its own title. A new section type
 * gets the default with no change here.
 */
const addOptions: Partial<Record<SectionType, Partial<SectionAddOption>>> = {
  custom: { repeatable: true, asksForTitle: true },
}

export function sectionAddOption(type: SectionType): SectionAddOption {
  return { ...DEFAULT_OPTION, ...addOptions[type] }
}

export type SectionChoice = { type: SectionType; defaultTitle: string }

export type SectionChoices = {
  /** Types that the user adds with one click, in the order of the registry. */
  quick: SectionChoice[]
  /** Types that the user adds with a title. */
  titled: SectionChoice[]
}

/** The section types that the user can add to a CV that has sections of these types. */
export function sectionChoices(presentTypes: readonly SectionType[]): SectionChoices {
  const present = new Set(presentTypes)
  const choices: SectionChoices = { quick: [], titled: [] }
  for (const { type, defaultTitle } of sectionDefinitions) {
    const option = sectionAddOption(type)
    if (present.has(type) && !option.repeatable) continue
    ;(option.asksForTitle ? choices.titled : choices.quick).push({ type, defaultTitle })
  }
  return choices
}
