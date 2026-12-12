import type { ComponentType } from 'react'
import { EditorBackupButton } from '~/editor/shell/EditorBackupButton'
import { EditorDownloadButton } from '~/editor/shell/EditorDownloadButton'

/**
 * The actions in the editor header, from left to right (the main action
 * last). To add one, write its component and add it here.
 */
export const headerActions: readonly ComponentType[] = [EditorBackupButton, EditorDownloadButton]
