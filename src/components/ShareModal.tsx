import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { Lang } from '../i18n'
import { DICT } from '../i18n'

// Some older lib.dom.d.ts surfaces don't declare navigator.share; in newer
// TS it's there but typed as required. Type-check by reading it off a
// `unknown` cast to keep the call sites portable.
type ShareFn = (data: { url?: string; title?: string; text?: string }) => Promise<void>
function getNativeShare(): ShareFn | null {
  if (typeof navigator === 'undefined') return null
  const fn = (navigator as unknown as { share?: ShareFn }).share
  return typeof fn === 'function' ? fn.bind(navigator) : null
}

/**
 * Visitor-facing share affordance for /share/:id. Shows the live OG card
 * preview (the same PNG bots will scrape and display in chat) alongside a
 * copy-to-clipboard URL input. Opens the native share sheet on platforms
 * that support it (Web Share API — most mobile, some desktop).
 *
 * Why preview the OG card? Two reasons: (1) it tells the visitor "yes,
 * this is what your DM will look like" before they hit send — anxiety-
 * killer; (2) it doubles as a visual confirmation that this project has
 * been formally curated (the card is editorial, not generic).
 */
export function ShareModal({ open, ...props }: ShareDialogProps & { open: boolean }) {
  // The page keeps ShareModal mounted while it's closed. Mounting the dialog
  // only while open means a failed-copy message (or a copy still pending at
  // close) can't leak into the next opening.
  return open ? <ShareDialog {...props} /> : null
}

type ShareDialogProps = {
  lang: Lang
  sessionId: string
  onClose: () => void
}

function ShareDialog({ lang, sessionId, onClose }: ShareDialogProps) {
  const t = DICT[lang].sessionAdvancements
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const urlInputRef = useRef<HTMLInputElement>(null)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')

  const langPrefix = lang === 'en' ? '/en' : ''
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${langPrefix}/share/${sessionId}`
      : `${langPrefix}/share/${sessionId}`
  const ogUrl = `/og/share/${sessionId}${lang === 'en' ? '?lang=en' : ''}`

  // Focus the close button when the modal opens; restore focus on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeBtnRef.current?.focus()
    return () => {
      previouslyFocused?.focus()
    }
  }, [])

  // Escape key dismisses. Captured at the dialog level so it doesn't escape
  // to other handlers (TimeTravelScrubber has its own arrow-key listener).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopyState('copied')
      // Only undo "copied": a failure that lands within these 2 s has to stay
      // on screen.
      window.setTimeout(() => setCopyState((s) => (s === 'copied' ? 'idle' : s)), 2000)
    } catch {
      /* Copy refused, or navigator.clipboard is missing altogether (insecure
         context, in-app browser), which throws into the same path. This used
         to be a silent no-op, so the click looked dead. Say so and leave the
         link selected. select() is explicit because Safari doesn't move focus
         to a clicked button: if the input already had focus, onFocus won't
         fire again. */
      setCopyState('failed')
      urlInputRef.current?.focus()
      urlInputRef.current?.select()
    }
  }

  const nativeShare = getNativeShare()
  const onNative = async () => {
    if (!nativeShare) return
    try {
      await nativeShare({ url: shareUrl, title: t.heading })
    } catch {
      /* user cancelled or share failed — no-op */
    }
  }

  // Minimal focus trap, same cycle as SiteSearch: the modal sits over the
  // page with aria-modal, so Tab must wrap inside the dialog instead of
  // walking into the (visually covered) document behind it.
  const onDialogKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key !== 'Tab') return
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button, input, [tabindex]:not([tabindex="-1"])',
    )
    if (!focusable || focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      className="share-modal__backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- a modal dialog legitimately owns its focus-trap handling */}
      <div
        ref={dialogRef}
        className="surface share-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        onKeyDown={onDialogKeyDown}
      >
        <header className="share-modal__head">
          <h2 id="share-modal-title" className="share-modal__title">
            {t.shareModalTitle}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="share-modal__close"
            onClick={onClose}
            aria-label={t.shareClose}
          >
            ✕
          </button>
        </header>
        <p className="share-modal__sub">{t.shareModalSub}</p>

        <div className="share-modal__preview-frame">
          <img
            className="share-modal__preview-img"
            src={ogUrl}
            alt={t.sharePreviewAlt}
            width={1200}
            height={630}
            loading="eager"
          />
        </div>

        <div className="share-modal__row">
          <input
            ref={urlInputRef}
            type="text"
            className="input share-modal__url mono"
            value={shareUrl}
            readOnly
            onFocus={(e) => e.currentTarget.select()}
            aria-label={t.shareHeading}
          />
          <button type="button" className="share-modal__copy" onClick={onCopy}>
            {copyState === 'copied' ? t.shareCopied : t.shareCopy}
          </button>
        </div>
        {/* One live region for both outcomes, in the dialog before its text
            changes (screen readers miss a region that arrives with its text).
            The failure is shown right here instead of in a second element, so
            it's never read twice. Success stays sr-only: the button label
            already shows it. */}
        <p
          className={copyState === 'failed' ? 'field__hint field__hint--error' : 'sr-only'}
          role="status"
          aria-live="polite"
        >
          {copyState === 'copied' ? t.shareCopied : copyState === 'failed' ? t.shareCopyFailed : ''}
        </p>

        {nativeShare && (
          <button type="button" className="share-modal__native mono" onClick={onNative}>
            {t.shareNative}
          </button>
        )}
      </div>
    </div>
  )
}
