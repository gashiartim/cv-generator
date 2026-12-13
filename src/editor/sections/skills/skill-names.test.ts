import { describe, expect, it } from 'vitest'
import { hasSkillSeparator, lastSeparatorIndex, splitSkillNames } from '~/editor/sections/skills/skill-names'

describe('skill names from typed or pasted text', () => {
  it('splits a list at commas, semicolons, tabs and line breaks', () => {
    expect(splitSkillNames('React, CSS;TypeScript\nNode.js\tGo')).toEqual(['React', 'CSS', 'TypeScript', 'Node.js', 'Go'])
  })

  it('trims each name, joins inner spaces and leaves out empty names', () => {
    expect(splitSkillNames('  Design   systems ,, ,\n')).toEqual(['Design systems'])
    expect(splitSkillNames('   ')).toEqual([])
  })

  it('finds a separator only when the text is a list', () => {
    expect(hasSkillSeparator('React, CSS')).toBe(true)
    expect(hasSkillSeparator('Node.js')).toBe(false)
  })

  it('finds the last separator, so the text after it can stay in the field', () => {
    expect(lastSeparatorIndex('React, CSS, Ty')).toBe(10)
    expect(lastSeparatorIndex('React')).toBe(-1)
  })
})
