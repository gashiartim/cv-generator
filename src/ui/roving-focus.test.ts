import { describe, expect, it } from 'vitest'
import { rovingIndex } from '~/ui/roving-focus'

describe('rovingIndex', () => {
  it.each([
    ['ArrowRight', 0, 1],
    ['ArrowRight', 2, 0],
    ['ArrowLeft', 0, 2],
    ['ArrowLeft', 2, 1],
    ['Home', 2, 0],
    ['End', 0, 2],
    ['ArrowDown', 1, null],
    ['a', 1, null],
  ])('%s from %i of 3 gives %s', (key, current, expected) => {
    expect(rovingIndex(key, current, 3)).toBe(expected)
  })

  it('gives null for an empty group', () => {
    expect(rovingIndex('Home', 0, 0)).toBeNull()
  })
})
