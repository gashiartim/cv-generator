/**
 * The CV list module: the screens where the user sees and manages all their
 * CVs, and starts a new one. It depends on the storage interfaces and the app
 * services, never on the editor or on a feature module: features come in
 * through the extension points below. Routes import from `~/cv-list` only.
 */
export { CVListScreen } from '~/cv-list/CVListScreen'
export { StartScreen } from '~/cv-list/start/StartScreen'
export { ReturningUserRedirect } from '~/cv-list/ReturningUserRedirect'
export type { CVLinkComponent, CVLinkProps, LinkProps, ScreenLinkComponent } from '~/cv-list/links'
export type { CVCardExtensionProps, CVListExtensions } from '~/cv-list/cv-list-extensions'
export type { StartChoice, StartChoiceProps, StoreNewCV } from '~/cv-list/start/start-choice'
