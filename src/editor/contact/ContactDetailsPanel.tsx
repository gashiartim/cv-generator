import { useContactActions } from '~/editor/actions/contact-actions'
import { LinksEditor } from '~/editor/contact/LinksEditor'
import { PhotoField } from '~/editor/contact/PhotoField'
import { TextField } from '~/editor/fields/TextField'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { CONTACT_DETAILS_ANCHOR, contactFieldAnchor } from '~/editor/shell/anchors'
import { CollapsiblePanel } from '~/editor/ui/CollapsiblePanel'

/** The contact details form. They are always at the top of the CV and are not a section. */
export function ContactDetailsPanel() {
  const contact = useCVSelector((cv) => cv.contactDetails)
  const actions = useContactActions()
  return (
    <div
      id={CONTACT_DETAILS_ANCHOR}
      className="scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <CollapsiblePanel title="Contact details" headingLevel={2}>
        <div className="flex flex-col gap-4 px-2 pb-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Name" value={contact.name} onChange={(name) => actions.update({ name })} autoComplete="name" />
            <TextField
              label="Professional title"
              value={contact.professionalTitle}
              onChange={(professionalTitle) => actions.update({ professionalTitle })}
              autoComplete="organization-title"
              placeholder="For example: Frontend Engineer"
            />
            <TextField
              label="Email"
              id={contactFieldAnchor('email')}
              type="email"
              value={contact.email}
              onChange={(email) => actions.update({ email })}
              autoComplete="email"
            />
            <TextField
              label="Phone"
              id={contactFieldAnchor('phone')}
              type="tel"
              value={contact.phone}
              onChange={(phone) => actions.update({ phone })}
              autoComplete="tel"
            />
          </div>
          <TextField
            label="Location"
            value={contact.location}
            onChange={(location) => actions.update({ location })}
            placeholder="City, country"
          />
          <LinksEditor links={contact.links} actions={actions} />
          <PhotoField />
        </div>
      </CollapsiblePanel>
    </div>
  )
}
