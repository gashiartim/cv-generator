import type { IdFactory } from '~/cv/model/id'

export type Link = {
  id: string
  url: string
  /** Optional. An empty label means "no label". */
  label: string
}

export type Photo = {
  dataUrl: string
}

export type ContactDetails = {
  name: string
  professionalTitle: string
  email: string
  phone: string
  location: string
  links: Link[]
  photo: Photo | null
  /** Off by default. */
  showPhoto: boolean
}

/** The text fields of the contact details. */
export type ContactFields = Pick<
  ContactDetails,
  'name' | 'professionalTitle' | 'email' | 'phone' | 'location'
>

export function createLink(newId: IdFactory, url = '', label = ''): Link {
  return { id: newId(), url, label }
}

export function createEmptyContactDetails(): ContactDetails {
  return {
    name: '',
    professionalTitle: '',
    email: '',
    phone: '',
    location: '',
    links: [],
    photo: null,
    showPhoto: false,
  }
}
