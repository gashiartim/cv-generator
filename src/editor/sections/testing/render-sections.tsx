import { render, within } from '@testing-library/react'
import { AppFeedback } from '~/app/AppFeedback'
import { AppServicesProvider } from '~/app/app-services'
import { TEST_NOW, testServices } from '~/app/testing/test-services'
import { createCV, type CV, type IdFactory, type SectionType } from '~/cv'
import { SectionList } from '~/editor/sections/SectionList'
import { sectionAnchor } from '~/editor/shell/anchors'
import { createEditorStore } from '~/editor/state/editor-store'
import { EditorStoreProvider } from '~/editor/state/editor-store-context'

/**
 * Renders the sections of a CV with their editors, the announcer and the
 * delete handling, for component tests of the section editors.
 */
export async function renderSections(prepare: (cv: CV, newId: IdFactory) => CV = (cv) => cv) {
  const services = testServices()
  const cv = prepare(createCV({ now: TEST_NOW, locale: 'en-GB', newId: services.newId }), services.newId)
  await services.repository.save(cv)
  const store = createEditorStore({ cv, ...services })
  render(
    <AppServicesProvider services={services}>
      <AppFeedback>
        <EditorStoreProvider store={store}>
          <SectionList />
        </EditorStoreProvider>
      </AppFeedback>
    </AppServicesProvider>,
  )
  const current = () => store.state.get().cv
  /** The queries inside the panel of the first section of this type. */
  function panel(type: SectionType) {
    const section = current().sections.find((item) => item.type === type)
    if (!section) throw new Error(`No ${type} section`)
    return within(document.getElementById(sectionAnchor(section.id))!)
  }
  return { store, current, panel }
}
