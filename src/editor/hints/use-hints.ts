import { useMemo } from 'react'
import { usePageCount } from '~/editor/document/rendered-document'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { findHints, type Hint } from '~/hints'

/** The hints for the CV of the editor and its page count. */
export function useHints(): Hint[] {
  const cv = useCVSelector((current) => current)
  const pageCount = usePageCount()
  return useMemo(() => findHints(cv, { pageCount }), [cv, pageCount])
}
