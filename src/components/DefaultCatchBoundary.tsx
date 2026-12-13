import {
  ErrorComponent,
  Link,
  rootRouteId,
  useMatch,
  useRouter,
} from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { primaryButtonClass, secondaryButtonClass } from '~/ui/styles'

export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const router = useRouter()
  const isRoot = useMatch({
    strict: false,
    select: (state) => state.id === rootRouteId,
  })

  console.error(error)

  return (
    <main className="min-w-0 flex-1 p-4 flex flex-col items-center justify-center gap-6">
      <h1 className="font-display text-2xl font-bold text-ink">Something went wrong</h1>
      <ErrorComponent error={error} />
      <div className="flex gap-2 items-center flex-wrap">
        <button
          onClick={() => {
            router.invalidate()
          }}
          className={primaryButtonClass}
        >
          Try again
        </button>
        {isRoot ? (
          <Link
            to="/"
            className={secondaryButtonClass}
          >
            Home
          </Link>
        ) : (
          <Link
            to="/"
            className={secondaryButtonClass}
            onClick={(e) => {
              e.preventDefault()
              window.history.back()
            }}
          >
            Go back
          </Link>
        )}
      </div>
    </main>
  )
}
