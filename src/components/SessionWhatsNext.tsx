import { DICT } from '../i18n'
import type { Lang } from '../i18n'
import type { SessionRow } from '../lib/sessionsApi'
import type { PaymentSummary } from '../lib/paymentsApi'
import { computeSla, formatRelativeWindow } from '../lib/format'

/**
 * One-line "you are here, here's what's next" strip rendered above the
 * payment block on /session/:id. Mirrors the state machine so the visitor
 * never has to guess what the system expects of them next.
 *
 * Hidden for admins — Marc has the status/tier strips for that. Hidden for
 * sessions where there's nothing distinctive to say (e.g. shipped without a
 * custodian decision is covered by the All-yours/Custodian sections
 * downstream).
 */
export function SessionWhatsNext({
  session,
  summary,
  isAdmin,
  lang,
}: {
  session: SessionRow
  /** May still be null while the summary fetch is in flight; we render a
   *  status-only message in that case and upgrade once it lands. */
  summary: PaymentSummary | null
  isAdmin: boolean
  lang: Lang
}) {
  if (isAdmin) return null

  const t = DICT[lang].sessionWhatsNext
  const sla = computeSla(session)

  // Triage / draft: SLA-driven copy. Highest information density when the
  // visitor's wondering whether Marc will reply.
  if (session.status === 'triage' || session.status === 'draft') {
    const window = sla.active
      ? sla.overdue
        ? t.slaOverdue
        : formatRelativeWindow(sla.msLeft, lang)
      : null
    return <Frame tone="info">{window ? t.triageWithSla(window) : t.triagePlain}</Frame>
  }

  if (session.status === 'rejected') {
    return <Frame tone="muted">{t.rejected}</Frame>
  }

  // Shipped: the next step is the ownership decision (Custodian by default
  // vs explicit All-yours opt-out). For the decision-pending variants we
  // return null on purpose — the MODE DÉPOSITAIRE and TOUT À TOI sections
  // rendered directly below already carry the same explanation in full
  // detail. Only post-decision status gets a strip.
  if (session.status === 'shipped') {
    const ackedAllYours = session.all_yours_acknowledged_at !== null
    const custActive = summary?.custodianStatus === 'active'
    const custPastDue = summary?.custodianStatus === 'past_due'
    if (custActive) return <Frame tone="ok">{t.shippedCustodianActive}</Frame>
    if (custPastDue) return <Frame tone="cta">{t.shippedCustodianPastDue}</Frame>
    if (ackedAllYours) return <Frame tone="ok">{t.shippedAllYoursAcked}</Frame>
    return null
  }

  // Active: branch on the server-computed build summary.
  const tier = session.tier
  if (tier === null) return <Frame tone="info">{t.activeNoTier}</Frame>
  if (tier === 0) return <Frame tone="info">{t.activeTier0}</Frame>
  if (!summary || !summary.build) return <Frame tone="info">{t.activeLoading}</Frame>

  const b = summary.build
  if (b.quotePending) return <Frame tone="info">{t.activeQuotePending}</Frame>
  if (b.nextIndex == null) return <Frame tone="ok">{t.activePaid}</Frame>
  if (b.paidCount === 0) return <Frame tone="cta">{t.activeUnpaid(b.installmentCount)}</Frame>
  return <Frame tone="ok">{t.activePartlyPaid(b.paidCount, b.installmentCount)}</Frame>
}

function Frame({
  tone,
  children,
}: {
  tone: 'info' | 'cta' | 'ok' | 'muted'
  children: React.ReactNode
}) {
  return (
    <aside
      className={`session-whats-next session-whats-next--${tone}`}
      role="status"
      aria-live="polite"
    >
      {children}
    </aside>
  )
}
