import { describe, expect, it } from 'vitest'
import { createLazyTemplateCatalog } from '~/render/template-catalog'
import { templates } from '~/render/templates/registry'

describe('the template catalog', () => {
  it('lists each template of the registry, in registry order, with no layout code', async () => {
    const summaries = await createLazyTemplateCatalog().list()
    expect(summaries).toEqual(
      templates.map((template) => ({ id: template.id, name: template.name, defaultFontPairId: template.defaultFontPairId })),
    )
  })
})
