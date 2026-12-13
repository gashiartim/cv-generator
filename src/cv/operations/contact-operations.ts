import {
  createLink,
  type ContactDetails,
  type ContactFields,
  type Link,
  type Photo,
} from '~/cv/model/contact-details'
import type { CV } from '~/cv/model/cv'
import type { IdFactory } from '~/cv/model/id'
import { append, insertAt, moveById, removeById, replaceById } from '~/cv/operations/list'
import { patch } from '~/cv/operations/patch'

function mapContactDetails(cv: CV, update: (details: ContactDetails) => ContactDetails): CV {
  return patch(cv, { contactDetails: update(cv.contactDetails) })
}

function mapLinks(cv: CV, update: (links: Link[]) => Link[]): CV {
  return mapContactDetails(cv, (details) => patch(details, { links: update(details.links) }))
}

export function updateContactDetails(cv: CV, changes: Partial<ContactFields>): CV {
  return mapContactDetails(cv, (details) => patch<ContactDetails>(details, changes))
}

export function addLink(cv: CV, newId: IdFactory, url = '', label = ''): CV {
  return mapLinks(cv, (links) => append(links, createLink(newId, url, label)))
}

export function updateLink(cv: CV, linkId: string, changes: Partial<Omit<Link, 'id'>>): CV {
  return mapLinks(cv, (links) => replaceById(links, linkId, (link) => patch(link, { ...changes, id: link.id })))
}

export function removeLink(cv: CV, linkId: string): CV {
  return mapLinks(cv, (links) => removeById(links, linkId))
}

export function moveLink(cv: CV, linkId: string, toIndex: number): CV {
  return mapLinks(cv, (links) => moveById(links, linkId, toIndex))
}

/** Pass null to remove the photo. */
export function setPhoto(cv: CV, photo: Photo | null): CV {
  return mapContactDetails(cv, (details) => patch(details, { photo }))
}

export function setShowPhoto(cv: CV, showPhoto: boolean): CV {
  return mapContactDetails(cv, (details) => patch(details, { showPhoto }))
}

/** Puts a link back at index, for example to undo a delete. */
export function insertLink(cv: CV, link: Link, index: number): CV {
  return mapLinks(cv, (links) => insertAt(links, link, index))
}
