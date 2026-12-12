import { AccentColorPicker } from '~/editor/design/AccentColorPicker'
import { DensityPicker } from '~/editor/design/DensityPicker'
import { FontPairPicker } from '~/editor/design/FontPairPicker'
import { PaperSizePicker } from '~/editor/design/PaperSizePicker'
import { TemplateGallery } from '~/editor/design/TemplateGallery'
import { CollapsiblePanel } from '~/editor/ui/CollapsiblePanel'

/** The part of the form for the look of the CV: template, style options and paper size. */
export function DesignPanel() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <CollapsiblePanel title="Template and style" headingLevel={2}>
        <div className="flex flex-col gap-6 px-2 pb-2">
          <TemplateGallery />
          <AccentColorPicker />
          <FontPairPicker />
          <DensityPicker />
          <PaperSizePicker />
        </div>
      </CollapsiblePanel>
    </div>
  )
}
