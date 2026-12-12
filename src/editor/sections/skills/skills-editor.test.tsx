// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { addEntry, addSkill, updateEntry, type CV, type EntryOf, type IdFactory } from '~/cv'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { renderSections } from '~/editor/sections/testing/render-sections'

afterEach(cleanup)

function groupsOf(cv: CV): EntryOf<'skills'>[] {
  const section = sectionOfType(cv, 'skills')
  return section.type === 'skills' ? section.content.entries : []
}

const namesOf = (cv: CV, group = 0) => groupsOf(cv)[group]!.skills.map((skill) => skill.name)

/** A Skills section with one group "Frontend" and these skills. */
function withGroup(...skills: string[]) {
  return (cv: CV, newId: IdFactory) => {
    const sectionId = sectionOfType(cv, 'skills').id
    let next = addEntry(cv, newId, sectionId)
    const groupId = groupsOf(next)[0]!.id
    next = updateEntry(next, sectionId, 'skills', groupId, { name: 'Frontend' })
    return skills.reduce((result, name) => addSkill(result, newId, sectionId, groupId, name), next)
  }
}

const newSkill = (panel: Awaited<ReturnType<typeof renderSections>>['panel']) => panel('skills').getByLabelText('New skill')

describe('the Skills editor', () => {
  it('adds a skill group, gives it the focus, and renames it', async () => {
    const { panel, current } = await renderSections()
    await act(async () => fireEvent.click(panel('skills').getByRole('button', { name: 'Add skill group' })))
    const name = panel('skills').getByLabelText('Skill group name')
    expect(document.activeElement).toBe(name)
    fireEvent.change(name, { target: { value: 'Frontend' } })
    expect(groupsOf(current())[0]!.name).toBe('Frontend')
    expect(panel('skills').getByRole('heading', { name: /Frontend/ })).toBeTruthy()
  })

  it('adds skills fast: Enter or a comma adds one, the focus stays for the next one', async () => {
    const { panel, current } = await renderSections(withGroup())
    const input = newSkill(panel)
    input.focus()
    fireEvent.change(input, { target: { value: 'React' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    fireEvent.change(input, { target: { value: 'CSS' } })
    fireEvent.keyDown(input, { key: ',' })
    expect(namesOf(current())).toEqual(['React', 'CSS'])
    expect((input as HTMLInputElement).value).toBe('')
    expect(document.activeElement).toBe(input)
    expect(screen.getByText('Skill added: CSS')).toBeTruthy()
  })

  it('splits a typed comma (phone keyboards) and keeps the text after it', async () => {
    const { panel, current } = await renderSections(withGroup())
    const input = newSkill(panel) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'React, Ty' } })
    expect(namesOf(current())).toEqual(['React'])
    expect(input.value).toBe('Ty')
  })

  it('adds each skill of a pasted list, also a list with line breaks', async () => {
    const { panel, current } = await renderSections(withGroup('React'))
    fireEvent.paste(newSkill(panel), { clipboardData: { getData: () => 'TypeScript, Node.js\nGo' } })
    expect(namesOf(current())).toEqual(['React', 'TypeScript', 'Node.js', 'Go'])
    expect(screen.getByText('3 skills added')).toBeTruthy()
  })

  it('splits a list pasted into a skill: the first name stays, the others go after it', async () => {
    const { panel, current } = await renderSections(withGroup('', 'CSS'))
    fireEvent.paste(panel('skills').getByLabelText('Skill 1 of 2'), { clipboardData: { getData: () => 'React, Vue' } })
    expect(namesOf(current())).toEqual(['React', 'Vue', 'CSS'])
  })

  it('Backspace in the empty "New skill" field goes to the last skill; in an empty skill it deletes it', async () => {
    const { panel, current } = await renderSections(withGroup('React', ''))
    fireEvent.keyDown(newSkill(panel), { key: 'Backspace' })
    const last = panel('skills').getByLabelText('Skill 2 of 2')
    expect(document.activeElement).toBe(last)

    await act(async () => fireEvent.keyDown(last, { key: 'Backspace' }))
    expect(namesOf(current())).toEqual(['React'])
    expect(document.activeElement).toBe(panel('skills').getByLabelText('Skill 1 of 1'))
    expect(screen.getByText('Skill deleted')).toBeTruthy()
  })

  it('renames a skill, and Enter in a skill goes to the "New skill" field', async () => {
    const { panel, current } = await renderSections(withGroup('Reakt'))
    const skill = panel('skills').getByLabelText('Skill 1 of 1')
    fireEvent.change(skill, { target: { value: 'React' } })
    fireEvent.keyDown(skill, { key: 'Enter' })
    expect(namesOf(current())).toEqual(['React'])
    expect(document.activeElement).toBe(newSkill(panel))
  })

  it('reorders skills with the move buttons and announces the new position', async () => {
    const { panel, current } = await renderSections(withGroup('React', 'CSS', 'Go'))
    await act(async () => fireEvent.click(panel('skills').getByRole('button', { name: 'Move skill 3 (Go) up' })))
    expect(namesOf(current())).toEqual(['React', 'Go', 'CSS'])
    expect(screen.getByText('Skill moved to position 2 of 3')).toBeTruthy()
  })

  it('deletes a skill with its button; the focus goes to the neighbour', async () => {
    const { panel, current } = await renderSections(withGroup('React', 'CSS'))
    await act(async () => fireEvent.click(panel('skills').getByRole('button', { name: 'Delete skill 1 (React)' })))
    expect(namesOf(current())).toEqual(['CSS'])
    expect(document.activeElement).toBe(panel('skills').getByLabelText('Skill 1 of 1'))
  })

  it('reorders and deletes skill groups', async () => {
    const { panel, current } = await renderSections((cv, newId) => {
      const sectionId = sectionOfType(cv, 'skills').id
      let next = addEntry(addEntry(cv, newId, sectionId), newId, sectionId)
      const [first, second] = groupsOf(next)
      next = updateEntry(next, sectionId, 'skills', first!.id, { name: 'Frontend' })
      return updateEntry(next, sectionId, 'skills', second!.id, { name: 'Backend' })
    })
    await act(async () => fireEvent.click(panel('skills').getByRole('button', { name: 'Move skill group 2 (Backend) up' })))
    expect(groupsOf(current()).map((group) => group.name)).toEqual(['Backend', 'Frontend'])
    expect(screen.getByText('Skill group moved to position 1 of 2')).toBeTruthy()
    await act(async () => fireEvent.click(panel('skills').getByRole('button', { name: 'Delete skill group 1 (Backend)' })))
    expect(groupsOf(current()).map((group) => group.name)).toEqual(['Frontend'])
    expect(screen.getByText('Skill group deleted')).toBeTruthy()
  })
})
