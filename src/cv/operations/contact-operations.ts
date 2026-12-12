import {
  createLink,
  type ContactDetails,
  type ContactFields,
  type Link,
  type Photo,
} from '~/cv/model/contact-details'
import type { CV } from '~/cv/model/cv'
import { append, moveById, removeById, replaceById } from '~/cv/operations/list'

function mapContactDetails(cv: CV, update: (details: ContactDetails) => ContactDetails): CV {
  const contactDetails = update(cv.contactDetails)
  return contactDetails === cv.contactDetails ? cv : { ...cv, contactDetails }
}

function mapLinks(cv: CV, update: (links: Link[]) => Link[]): CV {
  return mapContactDetails(cv, (details) => {
    const links = update(details.links)
    return links === details.links ? details : { ...details, links }
  })
}

export function updateContactDetails(cv: CV, patch: Partial<ContactFields>): CV {
  return mapContactDetails(cv, (details) => ({ ...details, ...patch }))
}

export function addLink(cv: CV, url = '', label = ''): CV {
  return mapLinks(cv, (links) => append(links, createLink(url, label)))
}

export function updateLink(cv: CV, linkId: string, patch: Partial<Omit<Link, 'id'>>): CV {
  return mapLinks(cv, (links) => replaceById(links, linkId, (link) => ({ ...link, ...patch })))
}

export function removeLink(cv: CV, linkId: string): CV {
  return mapLinks(cv, (links) => removeById(links, linkId))
}

export function moveLink(cv: CV, linkId: string, toIndex: number): CV {
  return mapLinks(cv, (links) => moveById(links, linkId, toIndex))
}

/** Pass null to remove the photo. */
export function setPhoto(cv: CV, photo: Photo | null): CV {
  return mapContactDetails(cv, (details) => ({ ...details, photo }))
}

export function setShowPhoto(cv: CV, showPhoto: boolean): CV {
  return mapContactDetails(cv, (details) => ({ ...details, showPhoto }))
}
