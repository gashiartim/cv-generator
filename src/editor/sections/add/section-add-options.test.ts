import { describe, expect, it } from 'vitest'
import { SECTION_TYPES } from '~/cv'
import { sectionAddOption, sectionChoices } from '~/editor/sections/add/section-add-options'
import { titleOrDefault } from '~/editor/sections/section-title'

const typesOf = (choices: { type: string }[]) => choices.map((choice) => choice.type)

describe('sectionChoices', () => {
  it('offers every section type of the registry for an empty CV; custom asks for a title', () => {
    const choices = sectionChoices([])
    expect([...typesOf(choices.quick), ...typesOf(choices.titled)].sort()).toEqual([...SECTION_TYPES].sort())
    expect(typesOf(choices.titled)).toEqual(['custom'])
    expect(choices.quick[0]).toEqual({ type: 'summary', defaultTitle: 'Summary' })
  })

  it('leaves out a typed section that the CV has, but always offers a custom section', () => {
    const choices = sectionChoices(['summary', 'experience', 'custom', 'custom'])
    expect(typesOf(choices.quick)).not.toContain('summary')
    expect(typesOf(choices.quick)).not.toContain('experience')
    expect(typesOf(choices.quick)).toContain('education')
    expect(typesOf(choices.titled)).toEqual(['custom'])
  })

  it('gives a type with no option of its own the default (one per CV, default title)', () => {
    expect(sectionAddOption('languages')).toEqual({ repeatable: false, asksForTitle: false })
  })
})

describe('titleOrDefault', () => {
  it('trims the title and falls back to the default title when it is empty', () => {
    expect(titleOrDefault('experience', '  Work history ')).toBe('Work history')
    expect(titleOrDefault('experience', '   ')).toBe('Experience')
    expect(titleOrDefault('custom', '')).toBe('Custom section')
  })
})
