// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { testServices } from '~/app/testing/test-services'
import { addBullet, addEntry, addLink, createCV, updateContactDetails, type CV } from '~/cv'
import { entriesOf, sectionOfType } from '~/cv/testing/test-helpers'
import { useContactActions } from '~/editor/actions/contact-actions'
import { useBulletActions, useEntryListActions } from '~/editor/actions/entry-actions'
import { useSectionListActions } from '~/editor/actions/section-actions'
import { createEditorStore } from '~/editor/state/editor-store'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'

/** Each delete returns what it removed; its `restore` puts it back at the same position with all its content. */
function setup(prepare: (cv: CV, newId: () => string) => CV) {
  const services = testServices()
  const cv = prepare(createCV({ now: '2026-01-01T00:00:00.000Z', locale: 'en-GB', newId: services.newId }), services.newId)
  const store = createEditorStore({ cv, ...services })
  const wrapper = ({ children }: { children: ReactNode }) => <EditorStoreProvider store={store}>{children}</EditorStoreProvider>
  return { store, wrapper, current: () => store.state.get().cv }
}

describe('delete actions report what they removed', () => {
  it('entry: index and restore', () => {
    const { wrapper, current } = setup((cv, newId) => {
      const id = sectionOfType(cv, 'experience').id
      return addEntry(addEntry(cv, newId, id), newId, id)
    })
    const sectionId = sectionOfType(current(), 'experience').id
    const before = current()
    const { result } = renderHook(() => useEntryListActions(sectionId), { wrapper })
    const second = entriesOf(before, sectionId)[1]!.id

    const removal = result.current.remove(second)
    expect(removal).toMatchObject({ noun: 'Entry', index: 1 })
    expect(entriesOf(current(), sectionId)).toHaveLength(1)
    removal!.restore()
    expect(current().sections).toEqual(before.sections)
    expect(result.current.remove('no-such-entry')).toBeNull()
  })

  it('bullet, link and section', () => {
    const { wrapper, current } = setup((cv, newId) => {
      const id = sectionOfType(cv, 'experience').id
      let next = addEntry(cv, newId, id)
      const entryId = entriesOf(next, id)[0]!.id
      next = addBullet(addBullet(next, newId, id, entryId), newId, id, entryId)
      return updateContactDetails(addLink(addLink(next, newId, 'a.dev'), newId, 'b.dev'), { name: 'Jane' })
    })
    const before = current()
    const sectionId = sectionOfType(before, 'experience').id
    const entry = entriesOf(before, sectionId)[0]! as { id: string; bullets: Array<{ id: string }> }
    const { result } = renderHook(
      () => ({
        bullets: useBulletActions(sectionId, entry.id),
        contact: useContactActions(),
        sections: useSectionListActions(),
      }),
      { wrapper },
    )

    const bullet = result.current.bullets.remove(entry.bullets[1]!.id)
    expect(bullet).toMatchObject({ noun: 'Bullet', index: 1 })
    bullet!.restore()

    const link = result.current.contact.removeLink(before.contactDetails.links[0]!.id)
    expect(link).toMatchObject({ noun: 'Link', index: 0 })
    link!.restore()

    const section = result.current.sections.remove(sectionId)
    expect(section).toMatchObject({ noun: 'Section', index: before.sections.findIndex((s) => s.id === sectionId) })
    section!.restore()

    expect(current().sections).toEqual(before.sections)
    expect(current().contactDetails).toEqual(before.contactDetails)
  })
})
