/**
 * /me/data + /en/me/data — "Mes données" / "My data".
 *
 * The Loi 25 right-of-access, reimagined. The machine-readable JSON export
 * still exists (the download button below), but this page renders the same
 * data as a designed, plain-language document: "everything I hold about
 * you, in clear words, on one page." A legal obligation turned into a trust
 * statement. Print-friendly — a visitor can keep a paper copy.
 *
 * Auth-gated like /me: the AuthProvider supplies the email; a signed-out
 * visitor sees the sign-in prompt.
 */

import { DICT } from '../i18n'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Lang } from '../i18n'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { SectionEyebrow } from '../components/SectionEyebrow'
import { IntakeSummary } from '../components/intake/IntakeSummary'
import { useAuth } from '../lib/authContext'
import { exportMyData, downloadJson, type ExportBundle } from '../lib/export'
import { formatDate } from '../lib/format'
import type { ProblemType } from '../lib/intakeSchemas'
import { attachmentUrl } from '../lib/attachmentsApi'
import { Surface } from '../components/Surface'
import { usePageMeta } from '../lib/usePageMeta'

interface ParsedIntake {
  type: ProblemType
  account: { email: string; name?: string }
  formData: Record<string, string>
  submittedAt: string
  napkin?: { png: string; text: string; savedAt: string }
}

function parseIntake(raw: string | null): ParsedIntake | null {
  if (!raw) return null
  try {
    const p = JSON.parse(raw)
    if (p && typeof p === 'object' && p.type && p.account && p.formData) return p as ParsedIntake
  } catch {
    // fall through
  }
  return null
}

export function MyData({ lang }: { lang: Lang }) {
  const t = DICT[lang].myData
  const { email, loading } = useAuth()
  const langPrefix = lang === 'en' ? '/en' : ''
  const [bundle, setBundle] = useState<ExportBundle | null>(null)
  // A failed export must never fall through to "I hold no sessions" — this is
  // the Loi 25 right-of-access page, and a fabricated empty bundle on a
  // caught exception told a visitor with real sessions that their data was
  // gone. Surface a retryable error instead, same shape as MePortal's
  // sessionsError.
  const [loadError, setLoadError] = useState(false)

  usePageMeta({ title: t.pageTitle, lang })

  useEffect(() => {
    if (loading || !email) return
    let cancelled = false
    exportMyData(email)
      .then((b) => {
        if (cancelled) return
        setBundle(b)
        setLoadError(false)
      })
      .catch(() => {
        if (!cancelled) setLoadError(true)
      })
    return () => {
      cancelled = true
    }
  }, [email, loading])

  // Retry handler for the error state — re-runs the same fetch on demand.
  const reload = () => {
    if (!email) return
    setLoadError(false)
    setBundle(null)
    exportMyData(email)
      .then((b) => setBundle(b))
      .catch(() => setLoadError(true))
  }

  const shell = (children: ReactNode) => (
    <div className="app">
      <Header lang={lang} variant="session" />
      <main id="main-content">
        <article className="section">
          <div className="section__inner privacy mydata">{children}</div>
        </article>
      </main>
      <Footer lang={lang} />
    </div>
  )

  if (loading) return shell(<p className="mydata__pending mono">{t.loading}</p>)

  if (!email) {
    // Signed-out /me/data: same centred card as /login and signed-out /me,
    // so the access-request flow stays visually one piece.
    return (
      <>
        <Header lang={lang} />
        <main className="page">
          <Surface as="section" className="page__panel">
            <SectionEyebrow lang={lang} feature={undefined}>
              {t.eyebrow}
            </SectionEyebrow>
            <h1>{t.title}</h1>
            <p>{t.notLoggedIn}</p>
            <p>
              <Link to={`${langPrefix}/login`} className="hero__cta">
                {t.signIn}
              </Link>
            </p>
          </Surface>
        </main>
        <Footer lang={lang} />
      </>
    )
  }

  if (loadError) {
    return shell(
      <div className="mydata__empty">
        <p role="alert" className="form__error">
          {t.loadError}
        </p>
        <button type="button" className="hero__cta" onClick={reload}>
          {t.retry}
        </button>
      </div>,
    )
  }

  if (!bundle) return shell(<p className="mydata__pending mono">{t.loading}</p>)

  return shell(
    <>
      <Link className="mydata__back mono" to={`${langPrefix}/me`}>
        {t.backToMe}
      </Link>
      <SectionEyebrow lang={lang} feature={undefined}>
        {t.eyebrow}
      </SectionEyebrow>
      <h1>{t.title}</h1>
      <p className="privacy__intro">{t.lead}</p>
      <p className="mono mydata__meta">
        {t.generatedFor(bundle.exportedBy)} · {t.generatedAt(bundle.exportedAt)} ·{' '}
        {t.countLine(bundle.sessions.length)}
      </p>

      <div className="mydata__actions">
        <button type="button" className="mydata__btn" onClick={() => downloadJson(bundle)}>
          {t.downloadJson}
        </button>
        <button
          type="button"
          className="mydata__btn mydata__btn--ghost"
          onClick={() => window.print()}
        >
          {t.print}
        </button>
      </div>

      {bundle.sessions.length === 0 && <p className="mydata__empty">{t.empty}</p>}

      {bundle.sessions.map(({ session, messages }) => {
        const intake = parseIntake(session.intake_json)
        // P1.8: napkin PNG lives in R2 for sessions submitted after the
        // migration, with intake_json.napkin.png empty. Resolve to the
        // attachment URL when that's the case; legacy sessions still carry
        // the inline data URL and pass through unchanged.
        const napkinPng =
          intake?.napkin?.png ||
          (session.napkin_attachment_id
            ? attachmentUrl(session.id, session.napkin_attachment_id)
            : null)
        const title = session.showcase_title?.trim() || `Session ${session.id.slice(0, 8)}`
        return (
          <section key={session.id} className="mydata__entry">
            <header className="mydata__entry-head">
              <h2 className="mydata__entry-title">{t.sessionHeading(title)}</h2>
              <span className="mono mydata__entry-status">
                {t.statusLabel} · {t.statusNames[session.status] ?? session.status}
              </span>
            </header>
            <p className="mono mydata__entry-dates">
              {t.createdLabel} {formatDate(new Date(session.created_at * 1000).toISOString(), lang)}
              {' · '}
              {t.updatedLabel} {formatDate(new Date(session.updated_at * 1000).toISOString(), lang)}
            </p>

            {intake ? (
              <Surface className="mydata__intake">
                <IntakeSummary
                  lang={lang}
                  account={intake.account}
                  type={intake.type}
                  values={intake.formData}
                  submittedAt={intake.submittedAt}
                />
              </Surface>
            ) : (
              <p className="mydata__muted">{t.intakeUnavailable}</p>
            )}

            {napkinPng && intake?.napkin && (
              <figure className="mydata__napkin">
                <figcaption className="mono">{t.napkinHeading}</figcaption>
                <img src={napkinPng} alt={t.napkinHeading} />
              </figure>
            )}

            <h3 className="mydata__thread-heading">{t.threadHeading(messages.length)}</h3>
            {messages.length > 0 && (
              <ol className="mydata__thread">
                {messages.map((m) => (
                  <li key={m.id} className="mydata__msg">
                    <p className="mono mydata__msg-meta">
                      {m.author === 'marc' ? t.marc : t.you} ·{' '}
                      {formatDate(new Date(m.created_at * 1000).toISOString(), lang)}
                      {m.attachments && m.attachments.length > 0 && (
                        <> · {t.attachmentsLine(m.attachments.length)}</>
                      )}
                    </p>
                    <p className="mydata__msg-body">{m.body}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )
      })}

      <Surface as="section" className="mydata__rights">
        <h2>{t.rightsHeading}</h2>
        <p>{t.rightsBody}</p>
        <p className="mydata__rights-links">
          <Link to={`${langPrefix}/me`}>{t.erasureLink}</Link>
          <a
            href={lang === 'fr' ? '/confidentialite' : '/en/privacy'}
            target="_blank"
            rel="noreferrer"
          >
            {t.privacyLink}
          </a>
        </p>
      </Surface>
    </>,
  )
}
