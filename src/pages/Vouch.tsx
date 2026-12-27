// Vouch submission page (/vouch + /en/vouch). Open form — no auth.
// Visitor types name, email, relationship, body, optional link; submits
// to POST /api/vouches. Server moderates before anything is public.
//
// Validation philosophy: mirror the server's VOUCH_LIMITS client-side so
// the visitor sees inline errors before sending. On 4xx, map the server's
// `error` string to a friendly localized message; on 429 show the
// rate-limit copy; on anything else fall back to the generic error.

import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { Surface } from '../components/Surface'
import { PAGE_FEATURE } from '../lib/features'
import { DICT, type Lang } from '../i18n'
import { ApiError } from '../lib/api'
import { frPunct } from '../lib/frPunct'
import {
  VOUCH_LIMITS,
  VOUCH_RELATIONSHIPS,
  submitVouch,
  type VouchRelationship,
} from '../lib/vouchesApi'
import { usePageMeta } from '../lib/usePageMeta'

interface FieldErrors {
  name?: string
  email?: string
  relationship?: string
  body?: string
  linkUrl?: string
}

export function Vouch({ lang }: { lang: Lang }) {
  const t = DICT[lang].vouches
  const ts = t.submit
  const langPrefix = lang === 'en' ? '/en' : ''

  // Optional session attribution via `?for=<id>`. When present, we ship it
  // with the submission and surface a contextual hint above the form so
  // the visitor knows what project this vouch is being filed under. Server
  // validates the session exists; an invalid id 400s and gets mapped to
  // the generic error.
  const [searchParams] = useSearchParams()
  const sessionFor = searchParams.get('for') || ''

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [relationship, setRelationship] = useState<VouchRelationship | ''>('')
  const [body, setBody] = useState('')
  const [linkUrl, setLinkUrl] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // A field's error clears as soon as the visitor edits that field — making
  // them re-submit just to find out whether the fix took is a dead loop.
  // Validation still reasserts on the next submit if the edit wasn't enough.
  const clearFieldError = (key: keyof FieldErrors) =>
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev))

  usePageMeta({ title: `${ts.pageTitle} — Marc`, lang })

  // Same fix as /question: a successful send unmounts the button that had
  // focus, so the thank-you heading takes it, and that is the announcement (no
  // live region on top). Gated on `submitted` because on a plain visit focus
  // isn't ours to take.
  useEffect(() => {
    if (submitted) headingRef.current?.focus()
  }, [submitted])

  // Flushed so each error is in the DOM and tied to its field before focus gets
  // there: a screen reader reads the description as it lands on the control.
  // Asking the DOM for the first invalid field means "first" is always the
  // visual order.
  function showFieldErrors(errs: FieldErrors) {
    flushSync(() => {
      setFieldErrors(errs)
      setGlobalError(null)
    })
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }

  // Mirror server-side validation so visitors see errors inline. Returns
  // `null` if everything is clean, otherwise the populated error map.
  function validate(): FieldErrors | null {
    const errs: FieldErrors = {}
    const trimmedName = name.trim()
    if (trimmedName.length < VOUCH_LIMITS.nameMin || trimmedName.length > VOUCH_LIMITS.nameMax) {
      errs.name = ts.errors.invalidName
    }
    const trimmedEmail = email.trim()
    if (!/\S+@\S+\.\S+/.test(trimmedEmail) || trimmedEmail.length > VOUCH_LIMITS.emailMax) {
      errs.email = ts.errors.invalidEmail
    }
    if (!relationship) {
      errs.relationship = ts.errors.invalidRelationship
    }
    const trimmedBody = body.trim()
    if (trimmedBody.length < VOUCH_LIMITS.bodyMin || trimmedBody.length > VOUCH_LIMITS.bodyMax) {
      errs.body = ts.errors.invalidBody
    }
    const trimmedLink = linkUrl.trim()
    if (trimmedLink.length > 0) {
      if (trimmedLink.length > VOUCH_LIMITS.linkUrlMax) {
        errs.linkUrl = ts.errors.invalidLink
      } else {
        try {
          const u = new URL(trimmedLink)
          if (u.protocol !== 'http:' && u.protocol !== 'https:') {
            errs.linkUrl = ts.errors.invalidLink
          }
        } catch {
          errs.linkUrl = ts.errors.invalidLink
        }
      }
    }
    return Object.keys(errs).length === 0 ? null : errs
  }

  // Live body counter — drives the hint label and helps people land in
  // the 30..600 sweet spot without hitting submit-time errors.
  const bodyLength = body.trim().length
  const bodyHint = useMemo(() => {
    if (bodyLength === 0) return ts.fields.bodyHint
    return `${bodyLength} / ${VOUCH_LIMITS.bodyMax}`
  }, [bodyLength, ts])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (submitting) return

    const errs = validate()
    if (errs) {
      showFieldErrors(errs)
      return
    }
    setFieldErrors({})
    setGlobalError(null)
    setSubmitting(true)
    try {
      await submitVouch({
        authorName: name.trim(),
        authorEmail: email.trim(),
        relationship: relationship as VouchRelationship,
        body: body.trim(),
        linkUrl: linkUrl.trim() || undefined,
        sessionId: sessionFor || undefined,
      })
      setSubmitted(true)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429) setGlobalError(ts.errors.rateLimit)
        else if (err.status === 400) {
          // Map the server's tag to the right field. Server tags are stable
          // strings; see functions/api/vouches.ts for the source of truth.
          const tag = err.message
          if (tag.includes('name')) showFieldErrors({ name: ts.errors.invalidName })
          else if (tag.includes('email')) showFieldErrors({ email: ts.errors.invalidEmail })
          else if (tag.includes('relationship'))
            showFieldErrors({ relationship: ts.errors.invalidRelationship })
          else if (tag.includes('body')) showFieldErrors({ body: ts.errors.invalidBody })
          else if (tag.includes('link')) showFieldErrors({ linkUrl: ts.errors.invalidLink })
          else setGlobalError(ts.errors.generic)
        } else {
          setGlobalError(ts.errors.generic)
        }
      } else {
        setGlobalError(ts.errors.generic)
      }
    } finally {
      // The button is disabled while sending, which can drop keyboard focus to
      // the body. Hand it back once it is enabled again, unless the visitor (or
      // a field error above) already put focus somewhere. After a success the
      // form is gone, so the ref is null and the heading keeps focus.
      flushSync(() => setSubmitting(false))
      if (document.activeElement === document.body) submitRef.current?.focus()
    }
  }

  function reset() {
    // Flushed so the form is back before focus moves: the button just pressed
    // goes away with the thank-you view.
    flushSync(() => {
      setName('')
      setEmail('')
      setRelationship('')
      setBody('')
      setLinkUrl('')
      setSubmitted(false)
      setFieldErrors({})
      setGlobalError(null)
    })
    nameRef.current?.focus()
  }

  if (submitted) {
    return (
      <div className="app">
        <Header lang={lang} />
        <main id="main-content" className="page" data-feature={PAGE_FEATURE['page.vouch']}>
          <Surface as="section" className="page__panel">
            <h1 ref={headingRef} tabIndex={-1}>
              {ts.successHeading}
            </h1>
            <p>{ts.successBody}</p>
            <p>
              <button type="button" className="hero__cta" onClick={reset}>
                {ts.submitAnother}
              </button>
            </p>
            <p>
              {/* If the visitor arrived via /vouch?for=:id, the natural
                  next destination is the project page they were just
                  vouching about — surface it ahead of "back home". */}
              {sessionFor && (
                <>
                  <Link to={`${langPrefix}/share/${encodeURIComponent(sessionFor)}`}>
                    {ts.backToProject}
                  </Link>
                  {' · '}
                </>
              )}
              <Link to={langPrefix || '/'}>{ts.backHome}</Link>
            </p>
          </Surface>
        </main>
        <Footer lang={lang} />
      </div>
    )
  }

  return (
    <div className="app">
      <Header lang={lang} />
      <main id="main-content" className="page" data-feature={PAGE_FEATURE['page.vouch']}>
        <Surface as="section" className="page__panel">
          <h1>{frPunct(ts.heading)}</h1>
          {/* The lead carries two "mot :" tight pairs — same treatment as
              the heading so the colon never strands on its own line. */}
          <p>{frPunct(ts.lead)}</p>
          {sessionFor && (
            <p className="field__hint vouch-form__for-project">
              {ts.forProjectPrefix}{' '}
              <Link to={`${langPrefix}/share/${encodeURIComponent(sessionFor)}`}>
                {ts.forProjectLink}
              </Link>
              {ts.forProjectSuffix}
            </p>
          )}
          <p className="field__hint">{ts.privacy}</p>
          {globalError && (
            <p role="alert" className="form__error">
              {globalError}
            </p>
          )}
          <form ref={formRef} onSubmit={onSubmit} className="form" noValidate>
            <div className="field">
              <label htmlFor="v-name" className="field__label">
                {ts.fields.nameLabel}
              </label>
              <input
                ref={nameRef}
                id="v-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  clearFieldError('name')
                }}
                placeholder={ts.fields.namePlaceholder}
                className="input field__input"
                autoComplete="name"
                maxLength={VOUCH_LIMITS.nameMax}
                required
                aria-describedby={fieldErrors.name ? 'v-name-error' : undefined}
                aria-invalid={fieldErrors.name ? true : undefined}
              />
              {fieldErrors.name && (
                <p id="v-name-error" role="alert" className="field__hint field__hint--error">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="v-email" className="field__label">
                {ts.fields.emailLabel}
              </label>
              <input
                id="v-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  clearFieldError('email')
                }}
                placeholder={ts.fields.emailPlaceholder}
                className="input field__input"
                autoComplete="email"
                maxLength={VOUCH_LIMITS.emailMax}
                required
                aria-describedby={fieldErrors.email ? 'v-email-error v-email-hint' : 'v-email-hint'}
                aria-invalid={fieldErrors.email ? true : undefined}
              />
              <p id="v-email-hint" className="field__hint">
                {ts.fields.emailHint}
              </p>
              {fieldErrors.email && (
                <p id="v-email-error" role="alert" className="field__hint field__hint--error">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="v-rel" className="field__label">
                {ts.fields.relationshipLabel}
              </label>
              <select
                id="v-rel"
                value={relationship}
                onChange={(e) => {
                  setRelationship(e.target.value as VouchRelationship | '')
                  clearFieldError('relationship')
                }}
                className="input field__input"
                required
                aria-describedby={fieldErrors.relationship ? 'v-rel-error' : undefined}
                aria-invalid={fieldErrors.relationship ? true : undefined}
              >
                <option value="">—</option>
                {VOUCH_RELATIONSHIPS.map((r) => (
                  <option key={r} value={r}>
                    {t.relationshipLabels[r]}
                  </option>
                ))}
              </select>
              {fieldErrors.relationship && (
                <p id="v-rel-error" role="alert" className="field__hint field__hint--error">
                  {fieldErrors.relationship}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="v-body" className="field__label">
                {ts.fields.bodyLabel}
              </label>
              <textarea
                id="v-body"
                value={body}
                onChange={(e) => {
                  setBody(e.target.value)
                  clearFieldError('body')
                }}
                placeholder={ts.fields.bodyPlaceholder}
                className="input field__input"
                rows={6}
                maxLength={VOUCH_LIMITS.bodyMax}
                required
                aria-describedby={fieldErrors.body ? 'v-body-error v-body-hint' : 'v-body-hint'}
                aria-invalid={fieldErrors.body ? true : undefined}
              />
              <p id="v-body-hint" className="field__hint">
                {bodyHint}
              </p>
              {fieldErrors.body && (
                <p id="v-body-error" role="alert" className="field__hint field__hint--error">
                  {fieldErrors.body}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="v-link" className="field__label">
                {ts.fields.linkLabel}
              </label>
              <input
                id="v-link"
                type="url"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value)
                  clearFieldError('linkUrl')
                }}
                placeholder={ts.fields.linkPlaceholder}
                className="input field__input"
                maxLength={VOUCH_LIMITS.linkUrlMax}
                aria-describedby={fieldErrors.linkUrl ? 'v-link-error v-link-hint' : 'v-link-hint'}
                aria-invalid={fieldErrors.linkUrl ? true : undefined}
              />
              <p id="v-link-hint" className="field__hint">
                {ts.fields.linkHint}
              </p>
              {fieldErrors.linkUrl && (
                <p id="v-link-error" role="alert" className="field__hint field__hint--error">
                  {fieldErrors.linkUrl}
                </p>
              )}
            </div>

            <button ref={submitRef} type="submit" disabled={submitting} className="hero__cta">
              {submitting ? ts.submitting : ts.submitButton}
            </button>
          </form>
        </Surface>
      </main>
      <Footer lang={lang} />
    </div>
  )
}
