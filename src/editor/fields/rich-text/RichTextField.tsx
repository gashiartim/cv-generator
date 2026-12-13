import { Bold, Italic, Link2 } from 'lucide-react'
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'
import type { RichText } from '~/cv'
import {
  applyLink,
  insertLineBreak,
  insertPlainText,
  isFormatActive,
  removeLink,
  toggleFormat,
  type InlineFormat,
} from '~/editor/fields/rich-text/format-commands'
import { LinkForm } from '~/editor/fields/rich-text/LinkForm'
import { richTextFromDom, richTextToHtml, sameRichText } from '~/editor/fields/rich-text/rich-text-dom'
import { enclosingLink, placeCaret, rangeInside, selectRange } from '~/editor/fields/rich-text/selection'
import { forcedColorsPressedClass, iconButtonClass, inputBorderClass, labelClass } from '~/ui/styles'
import { Toolbar } from '~/ui/Toolbar'

export type RichTextFieldHandle = {
  focus(at?: 'start' | 'end'): void
}

type RichTextFieldProps = {
  label: string
  /** The label is for screen readers only (for example a bullet in a list). */
  hideLabel?: boolean
  value: RichText
  onChange: (value: RichText) => void
  /** Allows line breaks (Enter). Without it, Enter calls `onEnter`. */
  multiline?: boolean
  placeholder?: string
  /** `inline`: the format buttons are above the field. `floating`: they show over the field when it has focus. */
  toolbar?: 'inline' | 'floating'
  onEnter?: () => void
  /** Backspace in an empty field. */
  onBackspaceWhenEmpty?: () => void
  ref?: Ref<RichTextFieldHandle>
}

type LinkDraft = { range: Range; url: string; canRemove: boolean }

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

function ToolbarButton({
  label,
  shortcut,
  pressed,
  onPress,
  children,
}: {
  label: string
  /** The letter of the shortcut with Ctrl (⌘ on a Mac). */
  shortcut: string
  pressed?: boolean
  onPress: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      // Keep the text selection in the field when the button is clicked.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onPress}
      aria-label={label}
      aria-pressed={pressed}
      aria-keyshortcuts={`Control+${shortcut} Meta+${shortcut}`}
      title={`${label} (${isMac() ? '⌘' : 'Ctrl+'}${shortcut})`}
      className={`${iconButtonClass} aria-pressed:bg-slate-200 aria-pressed:text-slate-900 dark:aria-pressed:bg-slate-700 dark:aria-pressed:text-white ${forcedColorsPressedClass}`}
    >
      {children}
    </button>
  )
}

/**
 * Text with bold, italic and links. The user does not write markup: the field
 * is an editable element, and each change is read back into rich text spans.
 * Shortcuts: Ctrl/⌘+B, Ctrl/⌘+I, Ctrl/⌘+K (link). Pasted text loses its format.
 */
export function RichTextField({
  label,
  hideLabel = false,
  value,
  onChange,
  multiline = false,
  placeholder,
  toolbar = 'inline',
  onEnter,
  onBackspaceWhenEmpty,
  ref,
}: RichTextFieldProps) {
  const id = useId()
  const labelId = `${id}-label`
  const editableRef = useRef<HTMLDivElement>(null)
  /** The rich text that the element shows now. */
  const shown = useRef<RichText | null>(null)
  /** The last selection in the field, to restore it after a toolbar button takes focus. */
  const lastRange = useRef<Range | null>(null)
  const [active, setActive] = useState({ bold: false, italic: false })
  const [linkDraft, setLinkDraft] = useState<LinkDraft | null>(null)

  const element = () => editableRef.current

  function markEmpty(target: HTMLElement) {
    target.dataset.empty = String((target.textContent ?? '') === '')
  }

  // Show a value that comes from outside (first render, undo, a different entry).
  useLayoutEffect(() => {
    const target = element()
    if (!target) return
    if (shown.current && sameRichText(shown.current, value)) return
    target.innerHTML = richTextToHtml(value)
    shown.current = value
    markEmpty(target)
  }, [value])

  function focus(at: 'start' | 'end' = 'end') {
    const target = element()
    if (!target) return
    target.focus()
    placeCaret(target, at)
  }

  useImperativeHandle(ref, () => ({ focus }))

  function refreshActive() {
    setActive({ bold: isFormatActive('bold'), italic: isFormatActive('italic') })
  }

  function rememberSelection() {
    const target = element()
    if (target) lastRange.current = rangeInside(target) ?? lastRange.current
  }

  /**
   * Focus back in the field, with the last selection. When the field has the
   * focus (keyboard shortcut, toolbar button), its live selection is the one
   * to format: it is not replaced.
   */
  function restoreSelection() {
    const target = element()
    if (!target || document.activeElement === target) return
    target.focus()
    if (lastRange.current) selectRange(lastRange.current)
  }

  function readContent() {
    const target = element()
    if (!target) return
    const next = richTextFromDom(target, { multiline })
    shown.current = next
    markEmpty(target)
    if (!sameRichText(next, value)) onChange(next)
  }

  function format(kind: InlineFormat) {
    restoreSelection()
    toggleFormat(kind)
    refreshActive()
  }

  function openLinkForm() {
    const target = element()
    if (!target) return
    let range = rangeInside(target) ?? lastRange.current
    if (!range) {
      range = document.createRange()
      range.selectNodeContents(target)
      range.collapse(false)
    }
    const link = enclosingLink(target, range)
    if (link) {
      range = document.createRange()
      range.selectNodeContents(link)
    }
    setLinkDraft({ range, url: link?.getAttribute('href') ?? '', canRemove: link !== null })
  }

  function closeLinkForm() {
    setLinkDraft(null)
    restoreSelection()
  }

  function applyLinkDraft(url: string) {
    if (!linkDraft) return
    const target = element()
    setLinkDraft(null)
    target?.focus()
    selectRange(linkDraft.range)
    applyLink(url, linkDraft.range.collapsed)
  }

  function removeLinkDraft() {
    if (!linkDraft) return
    setLinkDraft(null)
    element()?.focus()
    selectRange(linkDraft.range)
    removeLink()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing) return
    const mod = (event.metaKey || event.ctrlKey) && !event.altKey
    const key = event.key.toLowerCase()
    if (mod && (key === 'b' || key === 'i')) {
      event.preventDefault()
      format(key === 'b' ? 'bold' : 'italic')
    } else if (mod && key === 'k') {
      event.preventDefault()
      rememberSelection()
      openLinkForm()
    } else if (event.key === 'Enter' && !mod) {
      event.preventDefault()
      if (multiline) insertLineBreak()
      else onEnter?.()
    } else if (event.key === 'Backspace' && onBackspaceWhenEmpty && (event.currentTarget.textContent ?? '') === '') {
      event.preventDefault()
      onBackspaceWhenEmpty()
    }
  }

  const toolbarClass =
    toolbar === 'floating'
      ? 'absolute right-0 bottom-full z-10 mb-1 hidden rounded-lg border border-slate-300 bg-white p-0.5 shadow-md group-focus-within:flex dark:border-slate-600 dark:bg-slate-900'
      : 'flex'

  return (
    <div className="group relative flex min-w-0 flex-col gap-1.5">
      <div className="flex items-end justify-between gap-2">
        <span id={labelId} className={hideLabel ? 'sr-only' : labelClass} onClick={() => focus()}>
          {label}
        </span>
        <Toolbar label={`Format ${label}`} className={`${toolbarClass} gap-0.5`}>
          <ToolbarButton label="Bold" shortcut="B" pressed={active.bold} onPress={() => format('bold')}>
            <Bold aria-hidden className="size-4" />
          </ToolbarButton>
          <ToolbarButton label="Italic" shortcut="I" pressed={active.italic} onPress={() => format('italic')}>
            <Italic aria-hidden className="size-4" />
          </ToolbarButton>
          <ToolbarButton label="Link" shortcut="K" onPress={openLinkForm}>
            <Link2 aria-hidden className="size-4" />
          </ToolbarButton>
        </Toolbar>
      </div>
      <div
        ref={editableRef}
        role="textbox"
        aria-multiline={multiline}
        aria-labelledby={labelId}
        contentEditable
        suppressContentEditableWarning
        tabIndex={0}
        spellCheck
        data-placeholder={placeholder}
        aria-placeholder={placeholder}
        onInput={readContent}
        onKeyDown={handleKeyDown}
        onKeyUp={refreshActive}
        onMouseUp={refreshActive}
        onFocus={refreshActive}
        onBlur={rememberSelection}
        onPaste={(event) => {
          event.preventDefault()
          const text = event.clipboardData.getData('text/plain')
          insertPlainText(multiline ? text : text.replace(/\s*\n\s*/g, ' '))
        }}
        onDrop={(event) => event.preventDefault()}
        className={[
          `block w-full min-w-0 rounded-lg ${inputBorderClass} bg-white px-3 py-2 text-sm whitespace-pre-wrap break-words text-slate-900`,
          'dark:bg-slate-900 dark:text-slate-100',
          'focus:border-blue-600 focus:outline-2 focus:-outline-offset-1 focus:outline-blue-600',
          'dark:focus:border-blue-400 dark:focus:outline-blue-400',
          '[&_a]:text-blue-700 [&_a]:underline dark:[&_a]:text-blue-300',
          'data-[empty=true]:before:pointer-events-none data-[empty=true]:before:text-slate-500 data-[empty=true]:before:content-[attr(data-placeholder)] dark:data-[empty=true]:before:text-slate-400',
          multiline ? 'min-h-24' : 'min-h-10',
        ].join(' ')}
      />
      {linkDraft ? (
        <LinkForm
          initialUrl={linkDraft.url}
          canRemove={linkDraft.canRemove}
          onApply={applyLinkDraft}
          onRemove={removeLinkDraft}
          onCancel={closeLinkForm}
        />
      ) : null}
    </div>
  )
}
