import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { StatusMessage } from '~/ui/StatusMessage'
import { primaryButtonClass, secondaryButtonClass } from '~/ui/styles'

/** The page for an unknown URL. */
export function NotFound({ children }: { children?: ReactNode }) {
  return (
    <StatusMessage title="This page does not exist">
      {children ?? <p>The address may be wrong, or the page has moved.</p>}
      <p className="mt-4 flex flex-wrap justify-center gap-2">
        <Link to="/cvs" className={primaryButtonClass}>
          Go to your CVs
        </Link>
        <Link to="/" className={secondaryButtonClass}>
          Go to the start page
        </Link>
      </p>
    </StatusMessage>
  )
}
