// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { testServices } from '~/app/testing/test-services'
import { addEntry, addSkill, createCV, type CV, type EntryOf } from '~/cv'
import { sectionOfType } from '~/cv/testing/test-helpers'
import { useSkillActions } from '~/editor/actions/skill-actions'
import { createEditorStore } from '~/editor/state/editor-store'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'

function setup() {
  const services = testServices()
  let cv = createCV({ now: '2026-01-01T00:00:00.000Z', locale: 'en-GB', newId: services.newId })
  const sectionId = sectionOfType(cv, 'skills').id
  cv = addEntry(cv, services.newId, sectionId)
  const groupId = groupOf(cv).id
  for (const name of ['React', 'CSS']) cv = addSkill(cv, services.newId, sectionId, groupId, name)
  const store = createEditorStore({ cv, ...services })
  const wrapper = ({ children }: { children: ReactNode }) => <EditorStoreProvider store={store}>{children}</EditorStoreProvider>
  const { result } = renderHook(() => useSkillActions(sectionId, groupId), { wrapper })
  return { actions: () => result.current, current: () => store.state.get().cv }
}

function groupOf(cv: CV): EntryOf<'skills'> {
  const section = sectionOfType(cv, 'skills')
  if (section.type !== 'skills') throw new Error('not skills')
  return section.content.entries[0]!
}

const names = (cv: CV) => groupOf(cv).skills.map((skill) => skill.name)

describe('skill actions', () => {
  it('adds many skills at an index in one change and returns their ids', () => {
    const { actions, current } = setup()
    const ids = actions().add(['TypeScript', 'Go'], 1)
    expect(names(current())).toEqual(['React', 'TypeScript', 'Go', 'CSS'])
    expect(ids).toEqual(groupOf(current()).skills.slice(1, 3).map((skill) => skill.id))
  })

  it('a delete reports what it removed, and restore puts it back at its position', () => {
    const { actions, current } = setup()
    const before = current()
    const removal = actions().remove(groupOf(before).skills[0]!.id)
    expect(removal).toMatchObject({ noun: 'Skill', index: 0 })
    expect(names(current())).toEqual(['CSS'])
    removal!.restore()
    expect(current().sections).toEqual(before.sections)
    expect(actions().remove('no-such-skill')).toBeNull()
  })
})
