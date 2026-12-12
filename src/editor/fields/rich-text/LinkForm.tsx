import { useEffect, useId, useRef, useState } from 'react'
import { isAllowedLinkUrl } from '~/editor/fields/rich-text/rich-text-dom'
import { descriptionClass, inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from '~/editor/ui/styles'

type LinkFormProps = {
  initialUrl: string
  /** True when the selection is in a link: the form then also has "Remove link". */
  canRemove: boolean
  onApply: (url: string) => void
  onRemove: () => void
  onCancel: () => void
}

/** The small form that asks for the address of a link in a rich text field. */
export function LinkForm({ initialUrl, canRemove, onApply, onRemove, onCancel }: LinkFormProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState(initialUrl)
  const [error, setError] = useState(false)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  function apply() {
    if (!isAllowedLinkUrl(url)) {
      setError(true)
      inputRef.current?.focus()
      return
    }
    onApply(url.trim())
  }

  return (
    <div
      className="mt-2 flex flex-col gap-2 rounded-lg border border-slate-300 bg-slate-50 p-3 dark:border-slate-600 dark:bg-slate-900"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          onCancel()
        }
      }}
    >
      <label htmlFor={id} className={labelClass}>
        Link address
      </label>
      <input
        ref={inputRef}
        id={id}
        type="url"
        inputMode="url"
        autoComplete="url"
        placeholder="https://example.com"
        value={url}
        onChange={(event) => {
          setUrl(event.target.value)
          setError(false)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            apply()
          }
        }}
        aria-invalid={error || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputClass}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-700 dark:text-red-300">
          Enter a web address (for example https://example.com) or an email link (mailto:…).
        </p>
      ) : (
        <p className={descriptionClass}>Press Enter to save, Escape to cancel.</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryButtonClass} onClick={apply}>
          Save link
        </button>
        {canRemove ? (
          <button type="button" className={secondaryButtonClass} onClick={onRemove}>
            Remove link
          </button>
        ) : null}
        <button type="button" className={secondaryButtonClass} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  )
}
