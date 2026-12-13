/**
 * The editor module: the screen where the user edits one CV next to its
 * Preview. Routes and the composition place import from `~/editor` only.
 */
export { StartCV } from '~/editor/session/StartCV'
export type { StartChoice as EditorStartChoice } from '~/editor/session/start-cv'
export { OpenCV } from '~/editor/session/OpenCV'
export { EditorSession } from '~/editor/session/EditorSession'
export { BackLinkProvider } from '~/editor/shell/back-link'
export { SiteLinkProvider } from '~/editor/shell/site-link'
export { HeaderActionsProvider, type HeaderAction, type HeaderActionProps } from '~/editor/shell/header-actions'
