/**
 * The CV model: the CV data shape, all changes to it, and the migration chain.
 * Pure TypeScript: no React, no storage, no PDF library.
 */

// Ids: pass createId (or a test factory) where a context needs newId
export { createId, type IdFactory } from '~/cv/model/id'

// Shape
export { CURRENT_SCHEMA_VERSION, DEFAULT_CV_NAME, type CV } from '~/cv/model/cv'
export { createCV, DEFAULT_SECTION_TYPES, type CreateCVOptions } from '~/cv/model/create-cv'
export {
  createEmptyContactDetails,
  createLink,
  isLinkEmpty,
  type ContactDetails,
  type ContactFields,
  type Link,
  type Photo,
} from '~/cv/model/contact-details'
export { createBullet, isBulletEmpty, type Bullet } from '~/cv/model/bullet'
export {
  isValidMonth,
  isValidYear,
  monthYear,
  PRESENT,
  type CVDate,
  type EndDate,
  type MonthYearDate,
  type PresentDate,
  type TextDate,
} from '~/cv/model/cv-date'
export {
  isRichTextEmpty,
  normalizeRichText,
  richTextFromPlain,
  toPlainText,
  type RichText,
  type TextSpan,
} from '~/cv/model/rich-text'
export {
  createDefaultStyleOptions,
  DEFAULT_STYLE_OPTIONS,
  DEFAULT_TEMPLATE_ID,
  DENSITIES,
  type Density,
  type FontPairId,
  type StyleOptions,
  type TemplateId,
} from '~/cv/model/style-options'
export { defaultPaperSize, PAPER_SIZES, type PaperSize } from '~/cv/model/paper-size'
export { hasSameContent } from '~/cv/model/same-content'

// Sections
export {
  getSectionDefinition,
  isSectionType,
  SECTION_TYPES,
  sectionDefinitions,
  type Section,
  type SectionContentOf,
  type SectionOf,
  type SectionType,
} from '~/cv/sections/registry'
export type { EntryListSectionDefinition, SectionDefinition } from '~/cv/sections/section-definition'
export { createSection } from '~/cv/sections/create-section'
// Type-specific helpers. Entry and content types come from the registry:
// use EntryOf<'experience'> and SectionContentOf<'summary'>.
export { createSkill, isSkillEmpty } from '~/cv/sections/skills'
export {
  LANGUAGE_LEVEL_CEFR,
  LANGUAGE_LEVEL_LABELS,
  LANGUAGE_LEVELS,
  type LanguageLevel,
} from '~/cv/sections/languages'

// Change functions
export {
  duplicateCV,
  keepLaterBackupTime,
  laterTimestamp,
  markBackedUp,
  renameCV,
  setPaperSize,
  setTemplate,
  touchCV,
  updateStyleOptions,
  type DuplicateCVOptions,
} from '~/cv/operations/cv-operations'
export {
  addLink,
  insertLink,
  moveLink,
  removeLink,
  setPhoto,
  setShowPhoto,
  updateContactDetails,
  updateLink,
} from '~/cv/operations/contact-operations'
export {
  addSection,
  duplicateSection,
  insertSection,
  moveSection,
  removeSection,
  renameSection,
  setSectionVisible,
} from '~/cv/operations/section-operations'
export { updateSectionContent } from '~/cv/operations/section-access'
export {
  addEntry,
  duplicateEntry,
  insertEntry,
  moveEntry,
  removeEntry,
  updateEntry,
  type EntryListSectionType,
  type EntryOf,
  type EntryPatch,
} from '~/cv/operations/entry-operations'
export { addBullet, insertBullet, moveBullet, removeBullet, updateBullet } from '~/cv/operations/bullet-operations'
export { addSkill, moveSkill, removeSkill, renameSkill } from '~/cv/operations/skill-operations'
export { insertSkill } from '~/cv/operations/skill-operations'
export { setCefrDisplay } from '~/cv/operations/languages-operations'
export { setSummaryText } from '~/cv/operations/summary-operations'

// Reading and migrations
export { readCV, type ReadContext } from '~/cv/read/read-cv'
// The one rule for link URLs (stored data, imports and the editor)
export { isSafeLinkUrl } from '~/cv/read/safe-url'
export {
  migrateCV,
  type MigrationFailure,
  type MigrationResult,
} from '~/cv/migrations/migrate-cv'
export type { Migration, MigrationContext } from '~/cv/migrations/migration'
export { migrations } from '~/cv/migrations/migrations'
export { isSafeImageDataUrl } from '~/cv/read/safe-url'
