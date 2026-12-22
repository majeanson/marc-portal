import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { Lang } from '../i18n'
import { Header } from '../components/Header'
import { SectionEyebrow } from '../components/SectionEyebrow'
import { PAGE_FEATURE } from '../lib/features'
import { Footer } from '../components/Footer'
import { useAuth } from '../lib/authContext'
import {
  listSessions,
  deleteMyAccount,
  type SessionRow,
  type SessionStatus,
} from '../lib/sessionsApi'
import { submitIntake } from '../lib/submitIntake'
import { captureException } from '../lib/sentry'
import { clearDraft, loadDraftWithTTL } from '../lib/draft'
import { markJustErased } from '../lib/erasureFlag'
import { PENDING_INTAKE_KEY, type PendingIntake } from './Intake'
import { getSchemaForType, localized, type ProblemType } from '../lib/intakeSchemas'
import { requestTitle } from '../lib/requestTitle'
import { computeSla, formatDate, formatRelativeWindow } from '../lib/format'
import { isUnread, seedIfMissing } from '../lib/unread'
import { PaymentActions } from '../components/PaymentActions'
import { LangPrefCard } from '../components/LangPrefCard'
import { FirstNameCard } from '../components/FirstNameCard'
import { Surface } from '../components/Surface'
import { usePageMeta } from '../lib/usePageMeta'

const COPY = {
  fr: {
    eyebrow: 'console',
    title: 'Mon espace',
    sub: 'Tes demandes, tes données, ton compte. Tout au même endroit.',
    intro: (e: string) => `Connecté en tant que ${e}.`,
    tileSessionsTitle: 'Mes demandes',
    tileSessionsBody: (n: number, active: number) =>
      n === 0
        ? 'Aucune pour l’instant.'
        : `${n} demande${n > 1 ? 's' : ''}${active > 0 ? ` · ${active} active${active > 1 ? 's' : ''}` : ''}.`,
    tileSessionsAction: 'Voir la liste ↓',
    tileNewTitle: 'Nouvelle demande',
    tileNewBody: 'Envoie-moi une demande pour un nouveau projet.',
    tileNewAction: 'Commencer →',
    tileDataTitle: 'Mes données',
    tileDataBody:
      'Loi 25 — droit d’accès. Tout ce que je détiens sur toi, en clair, sur une page — et en JSON si tu veux.',
    tileDataAction: 'Voir mes données →',
    tilePrivacyTitle: 'Confidentialité',
    tilePrivacyBody: 'Politique de confidentialité, hébergement, mes droits.',
    tilePrivacyAction: 'Lire la politique ↗',
    tileAccountTitle: 'Mon compte',
    tileAccountBody: 'Déconnexion ou suppression complète (Loi 25 — droit à l’effacement).',
    tileAccountSignout: 'Se déconnecter',
    tileAccountDelete: 'Supprimer mon compte',
    sectionSessionsTitle: 'Demandes',
    sectionAccountTitle: 'Compte & données',
    none: 'Aucune demande pour l’instant.',
    noneCta: 'Démarre une nouvelle demande.',
    newBtn: 'Nouvelle demande',
    loadError: 'Impossible de charger tes demandes.',
    retry: 'Réessayer',
    finalizing: 'Finalisation de ta demande…',
    statusLabel: 'Statut :',
    openBtn: 'Ouvrir →',
    logout: 'Se déconnecter',
    loading: 'Chargement…',
    notLoggedIn: 'Tu n’es pas connecté.',
    signIn: 'Se connecter',
    statsTotal: 'demande(s)',
    statsActive: 'en cours',
    statsTriage: 'en triage',
    statsDraft: 'reçue',
    statsShipped: 'livrée',
    statsRejected: 'refusée',
    statusNames: {
      draft: 'reçue',
      triage: 'en triage',
      // « en cours », pas « active » : c'est le mot que toutes les autres
      // surfaces client emploient pour cet état (SessionStatusStrip,
      // galerie, MyData).
      active: 'en cours',
      shipped: 'livrée',
      rejected: 'refusée',
    } as const,
    untitled: 'Demande sans titre',
    searchPlaceholder: 'Filtrer par mot-clé…',
    filterAll: 'Toutes',
    noMatches: 'Aucune demande ne correspond.',
    showClosed: (n: number) => `Voir les ${n} autres (livrées ou fermées)`,
    hideClosed: 'Replier les demandes fermées',
    slaDueLabel: 'Je te réponds',
    slaOverdue: 'En retard',
    deleteHeading: 'Supprimer mon compte et toutes mes données',
    deleteBody:
      'Loi 25 — droit à l’effacement. Cette action est immédiate et irréversible. Toutes tes demandes, messages et pièces jointes sont supprimés du serveur.',
    deleteBtn: 'Supprimer mes données',
    deleteConfirm: 'Confirmer la suppression',
    deleteCancel: 'Annuler',
    deleteConfirmDetail: (n: number) =>
      n === 0
        ? 'Aucune demande à effacer — il reste seulement ton courriel et tes préférences. Un courriel de confirmation t’est envoyé.'
        : `${n} demande${n > 1 ? 's' : ''} (avec messages, pièces jointes et historique de paiement) ${n > 1 ? 'seront effacées' : 'sera effacée'}, plus tes brouillons et tes préférences. Un courriel de confirmation t’est envoyé.`,
    deleting: 'Suppression…',
    deleteFailed: 'La suppression a échoué — réessaie ou écris-moi.',
    unreadBadge: 'NOUVEAU',
    // Payment copy now lives in src/components/PaymentActions.tsx (which owns
    // the section UI). Only the post-payment toast copy stays here because
    // it's rendered by /me's top-level <main>, not by PaymentActions.
    paymentJustReceived: 'Merci — paiement reçu.',
    paymentCanceled: 'Paiement annulé. Tu peux réessayer.',
    toastDismiss: 'Fermer',
    helpToggle: 'Comment ça marche ?',
    helpItems: [
      {
        q: 'C’est quoi une demande ?',
        a: 'Chaque demande que tu m’envoies est sauvegardée ici. Tu peux la rouvrir, la modifier et jaser avec moi dans le fil.',
      },
      {
        q: 'Que veulent dire les statuts ?',
        a: 'Reçue = je viens de la recevoir. En triage = je la lis et je te réponds bientôt. En cours = le build avance. Livrée = terminé. Refusée = pas un bon fit, et je t’ai expliqué pourquoi.',
      },
      {
        q: 'Pourquoi 72h ?',
        a: 'Je m’engage à te répondre (oui, non, ou « raconte-moi plus ») dans les 72 heures suivant ta soumission. Tu vois le compte à rebours sur chaque demande en attente.',
      },
      {
        q: 'Lien de connexion ?',
        a: 'Pas de mot de passe. Tu reçois un lien par courriel valide 30 minutes. Clique-le pour te connecter. Tu peux en redemander un à tout moment — c’est gratuit et instantané.',
      },
      {
        q: 'Modifier ou retirer une demande ?',
        a: 'Ouvre la demande, clique « Modifier » pour ajuster tes réponses. « Retirer cette demande » la cache du portail (je reçois une notification).',
      },
      {
        q: 'Mes données ?',
        a: 'La tuile « Mes données » ouvre une page qui montre, en clair, tout ce que je détiens sur toi — avec un export JSON si tu en veux une copie.',
      },
    ],
  },
  en: {
    eyebrow: 'console',
    title: 'My space',
    sub: 'Your requests, your data, your account. All in one place.',
    intro: (e: string) => `Signed in as ${e}.`,
    tileSessionsTitle: 'My requests',
    tileSessionsBody: (n: number, active: number) =>
      n === 0
        ? 'None yet.'
        : `${n} request${n > 1 ? 's' : ''}${active > 0 ? ` · ${active} active` : ''}.`,
    tileSessionsAction: 'See the list ↓',
    tileNewTitle: 'New proposal',
    tileNewBody: 'Send me a request for a new project.',
    tileNewAction: 'Start →',
    tileDataTitle: 'My data',
    tileDataBody:
      'Bill 25 — right of access. Everything I hold about you, in plain words, on one page — and as JSON if you want it.',
    tileDataAction: 'See my data →',
    tilePrivacyTitle: 'Privacy',
    tilePrivacyBody: 'Privacy policy, hosting, your rights.',
    tilePrivacyAction: 'Read the policy ↗',
    tileAccountTitle: 'My account',
    tileAccountBody: 'Sign out or delete entirely (Bill 25 — right to erasure).',
    tileAccountSignout: 'Sign out',
    tileAccountDelete: 'Delete my account',
    sectionSessionsTitle: 'Requests',
    sectionAccountTitle: 'Account & data',
    none: 'No requests yet.',
    noneCta: 'Start a new project proposal.',
    newBtn: 'New proposal',
    loadError: 'Could not load your requests.',
    retry: 'Retry',
    finalizing: 'Finalizing your request…',
    statusLabel: 'Status:',
    openBtn: 'Open →',
    logout: 'Sign out',
    loading: 'Loading…',
    notLoggedIn: "You're not signed in.",
    signIn: 'Sign in',
    statsTotal: 'request(s)',
    statsActive: 'active',
    statsTriage: 'in triage',
    statsDraft: 'received',
    statsShipped: 'shipped',
    statsRejected: 'declined',
    statusNames: {
      draft: 'received',
      triage: 'in triage',
      active: 'active',
      shipped: 'shipped',
      // "declined", not "rejected": the one EN word for this state on every
      // visitor-facing surface (the DB enum stays `rejected`).
      rejected: 'declined',
    } as const,
    untitled: 'Untitled request',
    searchPlaceholder: 'Filter by keyword…',
    filterAll: 'All',
    noMatches: 'No requests match.',
    showClosed: (n: number) => `Show the other ${n} (delivered or closed)`,
    hideClosed: 'Collapse closed requests',
    slaDueLabel: 'I reply',
    slaOverdue: 'Overdue',
    deleteHeading: 'Delete my account and all my data',
    deleteBody:
      'Bill 25 — right to erasure. This action is immediate and irreversible. All your requests, messages, and attachments are deleted from the server.',
    deleteBtn: 'Delete my data',
    deleteConfirm: 'Confirm deletion',
    deleteCancel: 'Cancel',
    deleteConfirmDetail: (n: number) =>
      n === 0
        ? 'No requests to erase — only your email and preferences remain. A confirmation email is on its way.'
        : `${n} request${n > 1 ? 's' : ''} (with messages, attachments, and payment history) will be erased, plus your drafts and preferences. A confirmation email is on its way.`,
    deleting: 'Deleting…',
    deleteFailed: 'Deletion failed — retry or write to me.',
    unreadBadge: 'NEW',
    // See FR side — payment copy lives in PaymentActions; toast copy stays.
    paymentJustReceived: 'Thanks — payment received.',
    paymentCanceled: 'Payment canceled. You can try again.',
    toastDismiss: 'Dismiss',
    helpToggle: 'How this works',
    helpItems: [
      {
        q: 'What is a request?',
        a: 'Every request you send me is saved here. You can reopen it, edit it, and chat with me in the thread.',
      },
      {
        q: 'What do the statuses mean?',
        a: "Draft = just received. Triage = Marc is reading and will reply soon. Active = build in progress. Shipped = done. Declined = not a fit, Marc'll have told you why.",
      },
      {
        q: 'Why 72 hours?',
        a: "I commit to a reply (yes, no, or 'tell me more') within 72 hours of submission. You'll see the countdown on every request waiting on me.",
      },
      {
        q: 'Sign-in link?',
        a: 'No password. You get a link by email valid for 30 minutes. Click to sign in. You can request a new one anytime — it’s free and instant.',
      },
      {
        q: 'Edit or withdraw a request?',
        a: "Open it, hit Edit to adjust your answers. 'Withdraw this request' hides it from the portal (I get a heads-up).",
      },
      {
        q: 'My data?',
        a: 'The "My data" tile opens a page that shows, in plain words, everything I hold about you — with a JSON export if you want a copy.',
      },
    ],
  },
} as const

interface IntakePreview {
  type: ProblemType
  submittedAt: string
}

function previewFromIntake(raw: string | null): IntakePreview | null {
  if (!raw) return null
  try {
    const obj = JSON.parse(raw) as { type?: unknown; submittedAt?: unknown }
    if (typeof obj.type === 'string' && typeof obj.submittedAt === 'string') {
      return { type: obj.type as ProblemType, submittedAt: obj.submittedAt }
    }
  } catch {
    // fall through
  }
  return null
}

export function MePortal({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const navigate = useNavigate()
  const { email, loading, logout } = useAuth()
  const [sessions, setSessions] = useState<SessionRow[] | null>(null)
  // A failed session fetch must not fall through to the "no sessions yet,
  // start one" empty state — a signed-in visitor with real sessions would
  // think theirs vanished. Surface a retryable error instead.
  const [sessionsError, setSessionsError] = useState(false)
  // Initialise from localStorage at construction time. If a pending intake is
  // stashed, we render the "finalizing" spinner straight away — no setState
  // in an effect (that would trip react-hooks/set-state-in-effect).
  // Pending-intake stash: only honour it if saved in the last 7 days. An
  // abandoned magic-link flow shouldn't auto-resurrect months later.
  const [finalizing, setFinalizing] = useState<boolean>(
    () => loadDraftWithTTL<PendingIntake>(PENDING_INTAKE_KEY, 7 * 24 * 3600 * 1000) !== null,
  )
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<SessionStatus | 'all'>('all')
  const [showAllClosed, setShowAllClosed] = useState(false)
  const [deleteState, setDeleteState] = useState<'idle' | 'confirming' | 'deleting' | 'error'>(
    'idle',
  )
  const langPrefix = lang === 'en' ? '/en' : ''

  // Post-payment toast. Stripe redirects to /me?paid=1 (success) or ?paid=0
  // (visitor canceled at Checkout). Initialize from URL at construction so a
  // render-cycle race can't race past it.
  const [searchParams, setSearchParams] = useSearchParams()
  const [paymentToast, setPaymentToast] = useState<'paid' | 'canceled' | null>(() => {
    const v = searchParams.get('paid')
    return v === '1' ? 'paid' : v === '0' ? 'canceled' : null
  })
  // Captured once at construction too — same reasoning as paymentToast
  // above — so it survives the effect below stripping ?pay= from the URL.
  // Threaded down to PaymentActions so it can tell "this specific payment"
  // apart from "some payment, eventually" when closing the post-Stripe-
  // redirect webhook race (see the reconciliation effect in
  // PaymentActions.tsx).
  const [justPaidPaymentId] = useState<string | null>(() =>
    searchParams.get('paid') === '1' ? searchParams.get('pay') : null,
  )
  // Once initialized, clear the URL params (so reload / share-link is clean)
  // and arm an auto-dismiss. Runs only when the toast first becomes non-null,
  // not on every searchParams change — react-router gives us a stable
  // setSearchParams, but reading searchParams.get() inside this effect would
  // re-fire it after we strip the params, which would race with auto-dismiss.
  useEffect(() => {
    if (paymentToast === null) return
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('paid')
        next.delete('pay')
        return next
      },
      { replace: true },
    )
    const timer = window.setTimeout(() => setPaymentToast(null), 8000)
    return () => window.clearTimeout(timer)
  }, [paymentToast, setSearchParams])

  const onDeleteAccount = async () => {
    if (deleteState !== 'confirming') {
      setDeleteState('confirming')
      return
    }
    setDeleteState('deleting')
    try {
      await deleteMyAccount()
      // Cookie is cleared server-side. Drop the just-erased flag, then
      // route to the /au-revoir ritual; that page reads the flag, plays
      // the fade-to-paper animation, and clears the flag. A full-window
      // navigation (not router push) makes sure the auth context starts
      // cold on the closing page.
      markJustErased()
      window.location.href = lang === 'fr' ? '/au-revoir' : '/en/goodbye'
    } catch {
      setDeleteState('error')
    }
  }

  usePageMeta({ title: `${t.title} — Marc`, lang })

  // Pending-intake handoff. After a magic-link sign-in, the visitor lands
  // here; if their pre-login intake is stashed in localStorage we persist it
  // as a session and jump them straight into it. Idempotent: a missing or
  // wrong-email stash falls through to the normal session list.
  useEffect(() => {
    if (loading || !email) return
    const pending = loadDraftWithTTL<PendingIntake>(PENDING_INTAKE_KEY, 7 * 24 * 3600 * 1000)
    if (!pending) return

    let cancelled = false
    ;(async () => {
      try {
        // Same orchestrator as Intake.tsx — splits the napkin PNG off into
        // its own R2-backed attachment after the session POST. A napkin-
        // upload failure here is reported but does not abort the navigate;
        // the visitor's session is what matters.
        const { session, napkinUploadError } = await submitIntake(pending.intake)
        if (cancelled) return
        if (napkinUploadError) {
          captureException(new Error(`napkin upload failed (post-link): ${napkinUploadError}`), {
            sessionId: session.id,
          })
        }
        clearDraft(PENDING_INTAKE_KEY)
        clearDraft('intake-draft')
        navigate(`${langPrefix}/session/${session.id}`, { replace: true })
      } catch {
        // Server rejected the stashed intake (rare). Surface the visitor's
        // session list so they aren't stuck on a spinner; they can re-submit.
        if (cancelled) return
        clearDraft(PENDING_INTAKE_KEY)
        setFinalizing(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [loading, email, navigate, langPrefix])

  useEffect(() => {
    if (!email || finalizing) return
    let cancelled = false
    listSessions()
      .then((r) => {
        if (cancelled) return
        // Seed last-seen for any session we've never tracked. Without this,
        // the visitor's own freshly-created session would render with a
        // "NEW" pill on first /me load.
        for (const s of r.sessions) seedIfMissing(s)
        setSessions(r.sessions)
        setSessionsError(false)
      })
      .catch(() => {
        if (!cancelled) setSessionsError(true)
      })
    return () => {
      cancelled = true
    }
  }, [email, finalizing])

  // Retry handler for the error state — re-runs the same fetch on demand.
  const reloadSessions = () => {
    setSessionsError(false)
    setSessions(null)
    listSessions()
      .then((r) => {
        for (const s of r.sessions) seedIfMissing(s)
        setSessions(r.sessions)
      })
      .catch(() => setSessionsError(true))
  }

  if (loading || finalizing) {
    return (
      <div className="app" data-feature={PAGE_FEATURE['page.me-portal']}>
        <Header lang={lang} variant="session" />
        <main id="main-content">
          <article className="section intake session-frame">
            <div className="section__inner">
              <p className="session-frame__pending">{finalizing ? t.finalizing : t.loading}</p>
            </div>
          </article>
        </main>
        <Footer lang={lang} />
      </div>
    )
  }

  if (!email) {
    // Signed-out /me: a centred card, deliberately the same shell as the
    // /login page it sends you to — so "Se connecter" lands somewhere that
    // looks like where you just were, not a different site.
    return (
      <div className="app" data-feature={PAGE_FEATURE['page.me-portal']}>
        <Header lang={lang} />
        <main id="main-content" className="page">
          <Surface as="section" className="page__panel">
            <SectionEyebrow lang={lang} feature={PAGE_FEATURE['page.me-portal']}>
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
      </div>
    )
  }

  const counts = countByStatus(sessions ?? [])
  const total = sessions?.length ?? 0
  const filtered = filterSessions(sessions ?? [], query, statusFilter, lang)
  // Twelve cards on a phone buries the one that needs attention. On the
  // unfiltered list, keep every open request plus the three most recent closed
  // ones; any filter or search shows everything it matches.
  const isClosed = (s: SessionRow) => s.status === 'shipped' || s.status === 'rejected'
  const collapsing = statusFilter === 'all' && query.trim() === '' && !showAllClosed
  let shown = filtered
  let hiddenClosed = 0
  if (collapsing) {
    let keptClosed = 0
    shown = filtered.filter((s) => {
      if (!isClosed(s)) return true
      keptClosed += 1
      return keptClosed <= 3
    })
    hiddenClosed = filtered.length - shown.length
  }

  const privacyHref = lang === 'fr' ? '/confidentialite' : '/en/privacy'

  return (
    <div className="app" data-feature={PAGE_FEATURE['page.me-portal']}>
      <Header lang={lang} variant="session" />
      <main id="main-content" className="me-portal me-portal--console">
        {paymentToast !== null && (
          <div
            className={`me-portal__toast me-portal__toast--${paymentToast}`}
            role="status"
            aria-live="polite"
          >
            <span className="me-portal__toast-body">
              {paymentToast === 'paid' ? t.paymentJustReceived : t.paymentCanceled}
            </span>
            <button
              type="button"
              className="me-portal__toast-dismiss"
              onClick={() => setPaymentToast(null)}
              aria-label={t.toastDismiss}
            >
              ✕
            </button>
          </div>
        )}
        <section className="me-portal__head">
          <SectionEyebrow lang={lang} feature={PAGE_FEATURE['page.me-portal']}>
            {t.eyebrow}
          </SectionEyebrow>
          <h1 className="me-portal__title">{t.title}</h1>
          <p className="me-portal__sub">{t.sub}</p>
          <p className="me-portal__intro mono">{t.intro(email)}</p>
        </section>

        {/* Tile-grid hub — quick-access to every visitor surface. The
            session list below is the working surface; tiles handle the
            "what else can I do here?" question without scrolling. */}
        <ul className="me-portal__tiles">
          <Surface as="li" className="me-portal__tile">
            <a href="#sessions" className="me-portal__tile-link">
              <div className="me-portal__tile-head">
                <h2 className="me-portal__tile-title">{t.tileSessionsTitle}</h2>
                {sessions !== null && sessions.length > 0 && (
                  <span className="mono me-portal__tile-badge">{total}</span>
                )}
              </div>
              <p className="me-portal__tile-body">
                {sessions === null ? t.loading : t.tileSessionsBody(total, counts.active)}
              </p>
              <span className="mono me-portal__tile-action">{t.tileSessionsAction}</span>
            </a>
          </Surface>

          <Surface as="li" className="me-portal__tile me-portal__tile--accent">
            <Link to={`${langPrefix}/intake`} className="me-portal__tile-link">
              <div className="me-portal__tile-head">
                <h2 className="me-portal__tile-title">{t.tileNewTitle}</h2>
              </div>
              <p className="me-portal__tile-body">{t.tileNewBody}</p>
              <span className="mono me-portal__tile-action">{t.tileNewAction}</span>
            </Link>
          </Surface>

          <Surface as="li" className="me-portal__tile">
            <Link to={`${langPrefix}/me/data`} className="me-portal__tile-link">
              <div className="me-portal__tile-head">
                <h2 className="me-portal__tile-title">{t.tileDataTitle}</h2>
              </div>
              <p className="me-portal__tile-body">{t.tileDataBody}</p>
              <span className="mono me-portal__tile-action">{t.tileDataAction}</span>
            </Link>
          </Surface>

          <Surface as="li" className="me-portal__tile">
            <a href={privacyHref} target="_blank" rel="noreferrer" className="me-portal__tile-link">
              <div className="me-portal__tile-head">
                <h2 className="me-portal__tile-title">{t.tilePrivacyTitle}</h2>
              </div>
              <p className="me-portal__tile-body">{t.tilePrivacyBody}</p>
              <span className="mono me-portal__tile-action">{t.tilePrivacyAction}</span>
            </a>
          </Surface>
        </ul>

        <section className="me-portal__list-section" id="sessions">
          <h2 className="me-portal__section-title mono">{t.sectionSessionsTitle}</h2>
          <Surface as="details" className="me-portal__help">
            <summary className="me-portal__help-summary mono">{t.helpToggle}</summary>
            <ul className="me-portal__help-list">
              {t.helpItems.map((item) => (
                <li key={item.q} className="me-portal__help-item">
                  <strong>{item.q}</strong>
                  <p>{item.a}</p>
                </li>
              ))}
            </ul>
          </Surface>
          {sessionsError ? (
            <div className="me-portal__empty">
              <p role="alert" className="form__error me-portal__empty-title">
                {t.loadError}
              </p>
              <button type="button" className="hero__cta" onClick={reloadSessions}>
                {t.retry}
              </button>
            </div>
          ) : sessions === null ? (
            <ul className="me-portal__cards" aria-busy="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <li key={i} className="me-portal__skeleton">
                  <div className="me-portal__skeleton-bar me-portal__skeleton-bar--meta" />
                  <div className="me-portal__skeleton-bar me-portal__skeleton-bar--title" />
                </li>
              ))}
            </ul>
          ) : sessions.length === 0 ? (
            <div className="me-portal__empty">
              <div className="me-portal__empty-mark" aria-hidden="true">
                ✦
              </div>
              <p className="me-portal__empty-title">{t.none}</p>
              <p className="me-portal__empty-body">{t.noneCta}</p>
              <Link to={`${langPrefix}/intake`} className="hero__cta">
                {t.newBtn}
              </Link>
            </div>
          ) : (
            <>
              <div className="me-portal__toolbar">
                <input
                  type="search"
                  className="input me-portal__search field__input"
                  placeholder={t.searchPlaceholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <div className="me-portal__filter-pills" role="tablist">
                  <FilterPill
                    active={statusFilter === 'all'}
                    onClick={() => setStatusFilter('all')}
                    label={t.filterAll}
                    n={total}
                  />
                  {(['active', 'triage', 'draft', 'shipped', 'rejected'] as const).map((s) =>
                    counts[s] > 0 ? (
                      <FilterPill
                        key={s}
                        active={statusFilter === s}
                        onClick={() => setStatusFilter(s)}
                        label={t.statusNames[s]}
                        n={counts[s]}
                        tone={s}
                      />
                    ) : null,
                  )}
                </div>
              </div>
              {filtered.length === 0 ? (
                <p className="me-portal__no-matches">{t.noMatches}</p>
              ) : (
                <ul className="me-portal__cards">
                  {shown.map((s) => (
                    <SessionCard
                      key={s.id}
                      session={s}
                      lang={lang}
                      langPrefix={langPrefix}
                      copy={t}
                      justPaidPaymentId={justPaidPaymentId}
                    />
                  ))}
                </ul>
              )}
              {(hiddenClosed > 0 ||
                (showAllClosed &&
                  statusFilter === 'all' &&
                  query.trim() === '' &&
                  filtered.filter(isClosed).length > 3)) && (
                <button
                  type="button"
                  className="link-btn mono"
                  onClick={() => setShowAllClosed((v) => !v)}
                  aria-expanded={showAllClosed}
                >
                  {showAllClosed ? t.hideClosed : t.showClosed(hiddenClosed)}
                </button>
              )}
            </>
          )}
        </section>

        <section className="me-portal__account-section">
          <h2 className="me-portal__section-title mono">{t.sectionAccountTitle}</h2>
          <FirstNameCard lang={lang} />
          <LangPrefCard lang={lang} />
          <div className="me-portal__account-actions">
            <button
              type="button"
              onClick={logout}
              className="link-btn mono me-portal__account-signout"
            >
              {t.tileAccountSignout}
            </button>
          </div>
          <div className="me-portal__danger-zone">
            <h3 className="me-portal__danger-heading">{t.deleteHeading}</h3>
            <p className="me-portal__danger-body">{t.deleteBody}</p>
            {deleteState === 'idle' || deleteState === 'error' ? (
              <button
                type="button"
                className="me-portal__danger-btn"
                onClick={() => setDeleteState('confirming')}
              >
                {t.deleteBtn}
              </button>
            ) : (
              <>
                <p className="me-portal__danger-body">
                  {t.deleteConfirmDetail(sessions?.length ?? 0)}
                </p>
                <div className="me-portal__danger-actions">
                  <button
                    type="button"
                    className="me-portal__danger-btn me-portal__danger-btn--confirm"
                    onClick={onDeleteAccount}
                    disabled={deleteState === 'deleting'}
                  >
                    {deleteState === 'deleting' ? t.deleting : t.deleteConfirm}
                  </button>
                  <button
                    type="button"
                    className="link-btn mono"
                    onClick={() => setDeleteState('idle')}
                    disabled={deleteState === 'deleting'}
                  >
                    {t.deleteCancel}
                  </button>
                </div>
              </>
            )}
            {deleteState === 'error' && (
              <p className="me-portal__danger-error mono">{t.deleteFailed}</p>
            )}
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </div>
  )
}

function filterSessions(
  sessions: SessionRow[],
  query: string,
  status: SessionStatus | 'all',
  lang: Lang,
): SessionRow[] {
  const q = query.trim().toLowerCase()
  return sessions.filter((s) => {
    if (status !== 'all' && s.status !== status) return false
    if (!q) return true
    if (s.id.toLowerCase().includes(q)) return true
    const preview = previewFromIntake(s.intake_json)
    if (preview) {
      const title = localized(getSchemaForType(preview.type).title, lang).toLowerCase()
      if (title.includes(q)) return true
      if (preview.submittedAt.toLowerCase().includes(q)) return true
    }
    return false
  })
}

function countByStatus(sessions: SessionRow[]) {
  const c = { draft: 0, triage: 0, active: 0, shipped: 0, rejected: 0 }
  for (const s of sessions) {
    if (s.status in c) c[s.status as keyof typeof c] += 1
  }
  return c
}

function FilterPill({
  active,
  label,
  n,
  tone,
  onClick,
}: {
  active: boolean
  label: string
  n: number
  tone?: 'active' | 'triage' | 'draft' | 'shipped' | 'rejected'
  onClick: () => void
}) {
  const cls = [
    'me-portal__filter-pill',
    active ? 'me-portal__filter-pill--active' : '',
    tone ? `me-portal__filter-pill--${tone}` : '',
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <button type="button" className={cls} onClick={onClick} role="tab" aria-selected={active}>
      <span>{label}</span>
      <span className="me-portal__filter-pill-n mono">{n}</span>
    </button>
  )
}

function SessionCard({
  session,
  lang,
  langPrefix,
  copy,
  justPaidPaymentId,
}: {
  session: SessionRow
  lang: Lang
  langPrefix: string
  copy: (typeof COPY)[Lang]
  justPaidPaymentId: string | null
}) {
  const preview = previewFromIntake(session.intake_json)
  const title = requestTitle(session.intake_json, lang) ?? copy.untitled
  const submittedAt = preview?.submittedAt ? formatDate(preview.submittedAt, lang) : null
  const href = `${langPrefix}/session/${session.id}`
  const statusLabel = copy.statusNames[session.status] ?? session.status
  const sla = computeSla(session)
  const unread = isUnread(session)
  return (
    <Surface as="li" className={`me-portal__card${unread ? ' me-portal__card--unread' : ''}`}>
      {/* Named by its content, not an aria-label: a label replaces everything
          inside, so « NOUVEAU », the due date and the status were never
          spoken. The .sr-only bits keep neighbouring spans from running
          together in that name; they're out of flow, so nothing moves. */}
      <Link to={href} className="me-portal__card-link">
        <div className="me-portal__card-main">
          <div className="me-portal__card-meta">
            <span className="me-portal__id mono">
              {session.id.slice(0, 8)}
              <span className="sr-only">, </span>
            </span>
            {submittedAt && (
              <span className="me-portal__date">
                {submittedAt}
                <span className="sr-only">, </span>
              </span>
            )}
            {unread && (
              <span className="me-portal__unread mono">
                {copy.unreadBadge}
                <span className="sr-only">, </span>
              </span>
            )}
            {sla.active && (
              <span
                className={`me-portal__sla mono${sla.overdue ? ' me-portal__sla--overdue' : ''}`}
              >
                {copy.slaDueLabel}{' '}
                {sla.overdue ? copy.slaOverdue : formatRelativeWindow(sla.msLeft, lang)}
                <span className="sr-only">, </span>
              </span>
            )}
          </div>
          <h2 className="me-portal__card-title">{title}</h2>
        </div>
        <div className="me-portal__card-side">
          <span
            className={`session-frame__status-pill session-frame__status-pill--${session.status}`}
          >
            <span className="sr-only">{copy.statusLabel} </span>
            {statusLabel}
            <span className="sr-only">, </span>
          </span>
          <span className="me-portal__open mono">{copy.openBtn}</span>
        </div>
      </Link>
      {session.status === 'active' && (
        <PaymentActions
          session={session}
          lang={lang}
          variant="compact"
          justPaidPaymentId={justPaidPaymentId}
        />
      )}
    </Surface>
  )
}
