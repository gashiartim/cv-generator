import { MAX_PHOTO_FILE_BYTES, MIN_PHOTO_SIDE_PX, type PhotoProblem } from '~/editor/contact/photo/prepare-photo'

const MAX_MB = MAX_PHOTO_FILE_BYTES / (1024 * 1024)

/** What the user reads when a file cannot become the photo, and what to do. */
export const PHOTO_PROBLEM_MESSAGES: Readonly<Record<PhotoProblem, string>> = {
  'not-an-image': 'This file is not an image. Choose a JPEG, PNG or WebP photo.',
  'too-large': `This image is larger than ${MAX_MB} MB. Choose a smaller file.`,
  unreadable: 'This image cannot be read. Choose a JPEG, PNG or WebP photo.',
  'too-small': `This image is too small. Choose one of at least ${MIN_PHOTO_SIDE_PX} × ${MIN_PHOTO_SIDE_PX} pixels.`,
}

export const PHOTO_FILE_TYPES = 'image/jpeg,image/png,image/webp'
