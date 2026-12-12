import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type Announce = (message: string) => void

const AnnouncerContext = createContext<Announce>(() => undefined)

/**
 * A polite live region for screen readers. Components announce the result of
 * an action that has no visible message (for example "Bullet moved to position 2 of 3").
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState({ text: '', count: 0 })
  const announce = useCallback<Announce>((text) => setMessage((current) => ({ text, count: current.count + 1 })), [])
  return (
    <AnnouncerContext.Provider value={announce}>
      {children}
      <div role="status" aria-live="polite" className="sr-only">
        {/* The key makes a repeated message a new announcement. */}
        <span key={message.count}>{message.text}</span>
      </div>
    </AnnouncerContext.Provider>
  )
}

export function useAnnounce(): Announce {
  return useContext(AnnouncerContext)
}
