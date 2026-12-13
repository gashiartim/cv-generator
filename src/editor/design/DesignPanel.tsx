import { AccentColorPicker } from '~/editor/design/AccentColorPicker'
import { DensityPicker } from '~/editor/design/DensityPicker'
import { FontPairPicker } from '~/editor/design/FontPairPicker'
import { PaperSizePicker } from '~/editor/design/PaperSizePicker'
import { TemplateGallery } from '~/editor/design/TemplateGallery'

/** The look of the CV (the content of the Template and style tab): template, style options and paper size. */
export function DesignPanel() {
  return (
    <div className="flex flex-col gap-8">
      <h2 className="sr-only">Template and style</h2>
      <TemplateGallery />
      <AccentColorPicker />
      <FontPairPicker />
      <DensityPicker />
      <PaperSizePicker />
    </div>
  )
}
