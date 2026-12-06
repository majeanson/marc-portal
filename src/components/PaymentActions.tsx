import { DICT } from '../i18n'
import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '../i18n'
import { patchSession, type SessionRow } from '../lib/sessionsApi'
import {
  getPaymentSummary,
  openCustomerPortal,
  startCheckout,
  type CustodianPlan,
  type PaymentKind,
  type PaymentSummary,
} from '../lib/paymentsApi'
import { ApiError } from '../lib/api'
import { formatDate, formatCadCents } from '../lib/format'
import { TIER_TOTAL_CENTS } from '../lib/pricing'

/**
 * Render-on-active payment surface. Lazy-fetches /api/payments?sessionId=...
 * and renders a structured block with up to three sections:
 *
 *   1. TEST MODE banner — when Stripe runs against a test key (sk_test_*).
 *   2. "Project payment" — installment-aware pay buttons. The server's
 *      `build` summary says which leg is owed and its amount (scoping credit
 *      already applied); a Tier-4 quote-pending state shows a hint instead.
 *      A scoping-report offer surfaces during triage.
 *   3. "Custodian mode" — the post-handoff ownership decision: two annual
 *      plans (Watch / Care), or the All-yours opt-out.
 *
 * Returns null when there's genuinely nothing to show yet (still loading, or
 * a 503/404 — Stripe unconfigured / no payment row for this session, both
 * graceful-degrade states). A real fetch failure (network, 5xx) instead
 * renders a one-line error with a retry button, so an outage doesn't read as
 * "this session has no payment section." The custodian decision is a
 * top-level section — it's the only ongoing financial commitment, so it's
 * presented clearly, not buried. See /handoff for the narrative it mirrors.
 */
export function PaymentActions({
  session: sessionProp,
  lang,
  variant = 'full',
  justPaidPaymentId = null,
}: {
  session: SessionRow
  lang: Lang
  /** 'full' (default): sectioned block with test banner, project section,
   *  custodian section with explainer copy. Used on /session/:id.
   * 'compact': just the primary Pay button (or paid pill / pending hint) and
   *  a single-line custodian status pill. Used on /me cards. */
  variant?: 'compact' | 'full'
  /** The `pay=<id>` query param from a Stripe success redirect
   *  (/me?paid=1&pay=<id>), threaded down from MePortal — which captures it
   *  at mount, before its own effect strips ?paid=/&pay= from the URL bar.
   *  Read via a prop rather than useSearchParams here so this component
   *  stays router-free (it's rendered inside SessionCard, one per session,
   *  and doesn't otherwise need route context). Used to close the
   *  post-checkout webhook race — see the reconciliation effect below. */
  justPaidPaymentId?: string | null
}) {
  const copy = DICT[lang].paymentActions
  const langPrefix = lang === 'en' ? '/en' : ''
  const [summary, setSummary] = useState<PaymentSummary | null>(null)
  // Distinct from `summary === null` (still loading, or nothing to show —
  // both render as null, matching the pre-existing "guess nothing" behaviour
  // during a normal fetch). This flags a genuine transient failure so the
  // block shows a retry instead of silently vanishing.
  const [summaryError, setSummaryError] = useState(false)
  const [pending, setPending] = useState<'idle' | 'checkout' | 'portal' | 'acking'>('idle')
  const [ackChecked, setAckChecked] = useState(false)
  const [ackError, setAckError] = useState(false)
  // Checkout/portal-open failure. Server messages here are already meaningful
  // ("already fully paid", "tier 4 not quoted") so we surface err.message
  // directly when it's an ApiError; only a non-API failure (network) falls
  // back to a generic line.
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  // Override for the ack timestamp so a successful PATCH updates the UI
  // without forcing the parent to refetch.
  const [ackedAtOverride, setAckedAtOverride] = useState<number | null>(null)
  const effectiveAckedAt =
    ackedAtOverride !== null ? ackedAtOverride : sessionProp.all_yours_acknowledged_at
  const session: SessionRow = {
    ...sessionProp,
    all_yours_acknowledged_at: effectiveAckedAt,
  }

  // Extracted so the retry button can re-run the exact same fetch. Returns a
  // cleanup closure (same cancelled-flag shape as the rest of the codebase's
  // fetch effects) — the mount effect uses it; the retry button ignores it,
  // which is safe since the button only exists while the component is mounted.
  const loadSummary = useCallback(() => {
    let cancelled = false
    getPaymentSummary(session.id)
      .then((s) => {
        if (cancelled) return
        setSummary(s)
        setSummaryError(false)
      })
      .catch((err) => {
        if (cancelled) return
        // 503 (Stripe unconfigured) and 404 (nothing to pay on this session,
        // e.g. Tier 0) are legitimate "nothing to show" states — the
        // graceful-degrade pattern this codebase uses everywhere for
        // optional bindings. Only a genuine transient failure (network,
        // unexpected 5xx) earns the retry UI; otherwise every Tier-0 session
        // would flash an error on load.
        if (err instanceof ApiError && (err.status === 503 || err.status === 404)) return
        setSummaryError(true)
      })
    return () => {
      cancelled = true
    }
  }, [session.id])

  useEffect(() => loadSummary(), [loadSummary])

  // Post-payment eventual-consistency window. Stripe redirects the browser
  // to /me?paid=1&pay=<id> as soon as Checkout completes, but the row for
  // that payment only flips to 'paid' once Stripe's webhook lands — which
  // can trail the redirect by a couple seconds. Without this, a visitor can
  // see the "paid, thanks" toast on /me sitting right above a Pay button
  // that still thinks the installment is owed. justPaidPaymentId lets us
  // check the *specific* row instead of guessing from the summary shape;
  // if it isn't marked paid yet, refetch twice more on a short backoff.
  // Deliberately not a polling loop: two bounded attempts, then settle
  // either way (a visitor sitting on the page longer than ~6s will get the
  // paid state on their next natural reload/action).
  const [reconcileAttempt, setReconcileAttempt] = useState(0)
  useEffect(() => {
    if (!justPaidPaymentId || !summary) return
    const row = summary.rows.find((r) => r.id === justPaidPaymentId)
    if (row?.status === 'paid') return
    if (reconcileAttempt >= 2) return
    const delayMs = reconcileAttempt === 0 ? 2000 : 4000
    const timer = window.setTimeout(() => {
      setReconcileAttempt((n) => n + 1)
      loadSummary()
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [justPaidPaymentId, summary, reconcileAttempt, loadSummary])

  if (!summary) {
    if (!summaryError) return null
    return (
      <p role="alert" className="mono me-portal__pay-ack-error">
        {copy.summaryError}{' '}
        <button type="button" className="link-btn mono" onClick={() => loadSummary()}>
          {copy.summaryRetry}
        </button>
      </p>
    )
  }

  const onPay = async (kind: PaymentKind, custodianPlan?: CustodianPlan) => {
    setPending('checkout')
    setCheckoutError(null)
    try {
      const r = await startCheckout({ sessionId: session.id, kind, custodianPlan, lang })
      window.location.assign(r.url)
    } catch (err) {
      setCheckoutError(err instanceof ApiError ? err.message : copy.checkoutErrorGeneric)
      setPending('idle')
    }
  }
  const onPortal = async () => {
    setPending('portal')
    setCheckoutError(null)
    try {
      const r = await openCustomerPortal({ sessionId: session.id, lang })
      window.location.assign(r.url)
    } catch (err) {
      setCheckoutError(err instanceof ApiError ? err.message : copy.checkoutErrorGeneric)
      setPending('idle')
    }
  }
  const onAckAllYours = async () => {
    if (!ackChecked || pending !== 'idle') return
    setPending('acking')
    setAckError(false)
    try {
      const r = await patchSession(session.id, { acknowledgeAllYours: true })
      setAckedAtOverride(r.session.all_yours_acknowledged_at)
    } catch {
      setAckError(true)
    } finally {
      setPending('idle')
    }
  }

  // The build summary is the single driver of the project section. It carries
  // the next unpaid installment (server-computed, scoping credit applied) or
  // signals a Tier-4 quote pending.
  const build = summary.build
  const payButton: { label: string } | null =
    build && build.nextIndex != null && build.nextAmountCents != null
      ? {
          label: copy.payInstallment(
            build.nextIndex,
            build.installmentCount,
            formatCadCents(build.nextAmountCents, lang),
          ),
        }
      : null

  // Community-rate anchor — when the discount is active, surface the regular
  // tier total so the visitor can verify the 20% themselves. Server sends
  // ONE reduced line item to Stripe (no Coupon row on the receipt), so this
  // is the only place the original price appears for them. For Tier 1-3 it's
  // the public tier total; for Tier 4 it's the admin's persisted quote.
  // Hidden if we can't compute a regular total (Tier 4 with no quote, or
  // an unclassified session).
  const communityRegularCents: number | null = (() => {
    if (!build?.community) return null
    if (build.tier === 1 || build.tier === 2 || build.tier === 3) {
      return TIER_TOTAL_CENTS[build.tier]
    }
    if (build.tier === 4 && session.tier4_amount_cents != null) {
      return session.tier4_amount_cents
    }
    return null
  })()

  const custodianState: 'none' | 'active' | 'past_due' | 'ended' =
    summary.custodianStatus === 'active'
      ? 'active'
      : summary.custodianStatus === 'past_due'
        ? 'past_due'
        : summary.custodianStatus === 'switched_to_tout_a_toi' ||
            summary.custodianStatus === 'canceled'
          ? 'ended'
          : 'none'

  // Sum all paid one-time rows (build legs + scoping) so a visitor who paid
  // several installments sees the running total. Custodian sub renewals are
  // excluded — they're a separate perpetual flow with its own Manage link.
  const oneTimeRows = summary.rows.filter((r) => r.kind !== 'custodian' && r.paid_at)
  const paidOneTimeCents = oneTimeRows
    .filter((r) => r.status === 'paid')
    .reduce((sum, r) => sum + r.amount_cents, 0)
  const refundedCents = oneTimeRows.reduce((sum, r) => sum + (r.refunded_amount_cents ?? 0), 0)
  const allOneTimeFullyRefunded =
    oneTimeRows.length > 0 && oneTimeRows.every((r) => r.status === 'refunded')
  const paidLabel = allOneTimeFullyRefunded
    ? copy.fullyRefunded(formatCadCents(refundedCents, lang))
    : paidOneTimeCents > 0
      ? copy.paidAmount(formatCadCents(paidOneTimeCents, lang))
      : copy.paid
  const partialRefundLabel =
    refundedCents > 0 && !allOneTimeFullyRefunded
      ? copy.partiallyRefunded(formatCadCents(refundedCents, lang))
      : null

  // Refund-request link surfaces whenever the visitor has paid something
  // one-time AND isn't already fully refunded. Build a prefilled mailto so
  // the visitor doesn't have to remember their session id — Marc gets the
  // context inline. Manual review by design (closes gap #3 from the prod-
  // readiness audit): a self-serve refund button would invite gaming and
  // also has to settle with Stripe out-of-band, which is the same operator
  // step either way.
  const refundContactEmail = 'marc@marcportal.com'
  const showRefundRequest = paidOneTimeCents > 0 && !allOneTimeFullyRefunded
  const refundMailto = showRefundRequest
    ? `mailto:${refundContactEmail}?subject=${encodeURIComponent(
        copy.refundRequestSubject(session.id),
      )}&body=${encodeURIComponent(
        copy.refundRequestBody(session.id, formatCadCents(paidOneTimeCents, lang)),
      )}`
    : null

  // Scoping report — paid note, or an offer during triage (before a tier).
  const scopingPaid = summary.scoping.paid
  const showScopingOffer = !scopingPaid && session.status === 'triage'
  const showScoping = scopingPaid || showScopingOffer

  // Project section state:
  //   'pay'           — payButton set (an installment is owed)
  //   'paid'          — build classified, all installments paid
  //   'pending-quote' — Tier 4 classified, admin hasn't quoted yet
  //   'hidden'        — no build (tier null or 0)
  const projectState: 'pay' | 'paid' | 'pending-quote' | 'hidden' = !build
    ? 'hidden'
    : build.quotePending
      ? 'pending-quote'
      : payButton
        ? 'pay'
        : 'paid'

  // More installments after this one? Mirror the old Tier-2 final-balance
  // timing hint — the button is live now, but waiting is fine.
  const showInstallmentHint = build != null && build.nextIndex != null && build.nextIndex > 1

  const allYoursAcked = session.all_yours_acknowledged_at !== null
  const showCustodianSection = session.status === 'shipped' || custodianState !== 'none'
  const showAllYoursSection =
    session.status === 'shipped' && custodianState !== 'active' && custodianState !== 'past_due'
  const showOwnershipDecision = showAllYoursSection || showCustodianSection

  const decisionPending =
    session.status === 'shipped' && custodianState === 'none' && !allYoursAcked

  // Nothing to show at all.
  if (projectState === 'hidden' && !showOwnershipDecision && !showScoping) {
    return null
  }

  // Compact variant: /me cards. Just the essentials — no explainer walls.
  if (variant === 'compact') {
    return (
      <div className="me-portal__card-payments me-portal__card-payments--compact">
        {checkoutError && (
          <p className="mono me-portal__pay-ack-error" role="alert" aria-live="assertive">
            {checkoutError}
          </p>
        )}
        {summary.stripeMode === 'test' && (
          <span
            className="me-portal__pay-test-chip mono"
            title={copy.testModeBody}
            aria-label={copy.testModeBody}
          >
            {copy.testModeBadge}
          </span>
        )}
        {projectState === 'pay' && payButton && (
          <button
            type="button"
            className="me-portal__pay-btn"
            onClick={() => onPay('build')}
            disabled={pending !== 'idle'}
          >
            {pending === 'checkout' ? copy.checkoutPending : payButton.label}
          </button>
        )}
        {projectState === 'paid' && (
          <>
            <span className="me-portal__pay-paid">{paidLabel}</span>
            {partialRefundLabel && (
              <span className="me-portal__pay-refund mono">{partialRefundLabel}</span>
            )}
          </>
        )}
        {projectState === 'pending-quote' && (
          <span className="me-portal__pay-muted">{copy.quotePending}</span>
        )}
        {build?.community && projectState !== 'hidden' && (
          <span className="me-portal__pay-section-tag mono">{copy.communityTag}</span>
        )}
        {communityRegularCents != null && projectState !== 'hidden' && (
          <span className="me-portal__pay-anchor mono">
            {copy.communityAnchor(formatCadCents(communityRegularCents, lang))}
          </span>
        )}
        {showCustodianSection && (
          <span
            className={`me-portal__pay-cust-pill me-portal__pay-cust-pill--${custodianState} mono`}
          >
            {copy.custodianHeading}
            {' · '}
            {custodianState === 'active' && copy.custodianActive}
            {custodianState === 'past_due' && copy.custodianPastDueLabel}
            {custodianState === 'ended' && copy.custodianEnded}
            {custodianState === 'none' && copy.custodianRecommended}
          </span>
        )}
        {showAllYoursSection && (
          <span className="me-portal__pay-cust-pill me-portal__pay-cust-pill--tout mono">
            {copy.toutAToiHeading}
            {' · '}
            {allYoursAcked
              ? copy.toutAToiCurrent
              : custodianState === 'ended'
                ? copy.toutAToiCurrent
                : copy.toutAToiOptOut}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="me-portal__card-payments">
      {checkoutError && (
        <p className="mono me-portal__pay-ack-error" role="alert" aria-live="assertive">
          {checkoutError}
        </p>
      )}
      {summary.stripeMode === 'test' && (
        <div className="me-portal__pay-test-banner" role="status">
          <span className="me-portal__pay-test-badge mono">{copy.testModeBadge}</span>
          <span className="me-portal__pay-test-body">{copy.testModeBody}</span>
        </div>
      )}

      {(projectState !== 'hidden' || showScoping) && (
        <section
          id="session-paiement"
          className="me-portal__pay-section"
          aria-labelledby={`pay-proj-${session.id}`}
        >
          <h3 className="me-portal__pay-section-title mono" id={`pay-proj-${session.id}`}>
            {copy.projectHeading}
            {build?.community && (
              <>
                {' '}
                <span className="me-portal__pay-section-tag mono">{copy.communityTag}</span>
              </>
            )}
          </h3>
          <div className="me-portal__pay-section-body">
            {projectState === 'pay' && payButton && (
              <button
                type="button"
                className="me-portal__pay-btn"
                onClick={() => onPay('build')}
                disabled={pending !== 'idle'}
              >
                {pending === 'checkout' ? copy.checkoutPending : payButton.label}
              </button>
            )}
            {projectState === 'paid' && (
              <>
                <span className="me-portal__pay-paid">{paidLabel}</span>
                {partialRefundLabel && (
                  <span className="me-portal__pay-refund mono">{partialRefundLabel}</span>
                )}
              </>
            )}
            {projectState === 'pending-quote' && (
              <span className="me-portal__pay-muted">{copy.quotePending}</span>
            )}
          </div>
          {refundMailto && (
            <p className="field__hint me-portal__pay-hint">
              <a className="mono" href={refundMailto}>
                {copy.refundRequestLabel}
              </a>{' '}
              {copy.refundRequestHint}
            </p>
          )}
          {/* Community-rate anchor — appears under the pay/paid state so the
              visitor sees the regular tier total they would otherwise have
              paid. Renders for both 'pay' (helps decide) and 'paid' (helps
              verify the receipt) states. */}
          {communityRegularCents != null && projectState !== 'pending-quote' && (
            <p className="field__hint me-portal__pay-hint mono">
              {copy.communityAnchor(formatCadCents(communityRegularCents, lang))}
            </p>
          )}
          {projectState === 'pay' && showInstallmentHint && (
            <p className="field__hint me-portal__pay-hint">{copy.installmentHint}</p>
          )}
          {/* Scoping report — a note once paid, an offer during triage. */}
          {scopingPaid && <p className="field__hint me-portal__pay-hint">{copy.scopingPaid}</p>}
          {showScopingOffer && (
            <div className="me-portal__pay-scoping">
              <p className="field__hint me-portal__pay-hint">{copy.scopingOffer}</p>
              <button
                type="button"
                className="me-portal__pay-btn me-portal__pay-btn--secondary"
                onClick={() => onPay('scoping')}
                disabled={pending !== 'idle'}
              >
                {pending === 'checkout' ? copy.checkoutPending : copy.payScoping}
              </button>
            </div>
          )}
          {projectState === 'pay' && (
            <a href="#session-conversation" className="me-portal__pay-ask-link mono">
              {copy.askFirst}
            </a>
          )}
        </section>
      )}

      {(() => {
        // Decision-pending puts Custodian first as the recommended path.
        // All other states show All-yours first ("current mode" framing).
        const custodianTag =
          custodianState === 'active'
            ? copy.custodianActive
            : custodianState === 'past_due'
              ? copy.custodianPastDueLabel
              : custodianState === 'ended'
                ? copy.custodianEnded
                : copy.custodianRecommended
        const custodianBody =
          custodianState === 'active'
            ? copy.custodianActiveBody
            : custodianState === 'past_due'
              ? copy.custodianPastDueBody
              : custodianState === 'ended'
                ? copy.custodianEndedBody
                : copy.custodianPitch

        const custodianSection = showCustodianSection ? (
          <section
            key="cust"
            id="session-livraison"
            className={`me-portal__pay-section me-portal__pay-custodian me-portal__pay-custodian--${custodianState}${decisionPending ? ' me-portal__pay-custodian--recommended' : ''}`}
            aria-labelledby={`pay-cust-${session.id}`}
          >
            <header className="me-portal__pay-section-head">
              <h3 className="me-portal__pay-section-title mono" id={`pay-cust-${session.id}`}>
                {copy.custodianHeading}{' '}
                <span className="me-portal__pay-section-tag mono">{custodianTag}</span>
              </h3>
              <a className="me-portal__pay-details-link mono" href={`${langPrefix}/handoff`}>
                {copy.custodianDetailsLink}
              </a>
            </header>
            <p className="me-portal__pay-custodian-body">{custodianBody}</p>
            <div className="me-portal__pay-section-body">
              {(custodianState === 'none' || custodianState === 'ended') && (
                <div className="me-portal__pay-custodian-plans">
                  <button
                    type="button"
                    className="me-portal__pay-btn"
                    onClick={() => onPay('custodian', 'watch')}
                    disabled={pending !== 'idle'}
                  >
                    {pending === 'checkout' ? copy.checkoutPending : copy.payWatch}
                  </button>
                  <button
                    type="button"
                    className="me-portal__pay-btn"
                    onClick={() => onPay('custodian', 'care')}
                    disabled={pending !== 'idle'}
                  >
                    {pending === 'checkout' ? copy.checkoutPending : copy.payCare}
                  </button>
                </div>
              )}
              {(custodianState === 'active' || custodianState === 'past_due') && (
                <button
                  type="button"
                  className="me-portal__pay-portal link-btn"
                  onClick={onPortal}
                  disabled={pending !== 'idle'}
                >
                  {custodianState === 'past_due' ? copy.manageSubPastDue : copy.manageSub}
                </button>
              )}
            </div>
          </section>
        ) : null

        // All-yours has three visual variants: (a) acked, (b) sub ended,
        // (c) decision-pending → pitch + skills list + checkbox + confirm.
        const ackedDate =
          session.all_yours_acknowledged_at != null
            ? formatDate(
                new Date(session.all_yours_acknowledged_at * 1000).toISOString().slice(0, 10),
                lang,
              )
            : null
        const allYoursTag = allYoursAcked
          ? copy.toutAToiCurrent
          : custodianState === 'ended'
            ? copy.toutAToiEndedByCancel
            : copy.toutAToiOptOut
        const allYoursSection = showAllYoursSection ? (
          <section
            key="tout"
            className={`me-portal__pay-section me-portal__pay-tout-a-toi${decisionPending ? ' me-portal__pay-tout-a-toi--secondary' : ''}`}
            aria-labelledby={`pay-tout-${session.id}`}
          >
            <header className="me-portal__pay-section-head">
              <h3 className="me-portal__pay-section-title mono" id={`pay-tout-${session.id}`}>
                {copy.toutAToiHeading}{' '}
                <span className="me-portal__pay-section-tag mono">{allYoursTag}</span>
              </h3>
              <a className="me-portal__pay-details-link mono" href={`${langPrefix}/handoff`}>
                {copy.custodianDetailsLink}
              </a>
            </header>
            {allYoursAcked ? (
              <>
                <p className="me-portal__pay-custodian-body">
                  {ackedDate && (
                    <span className="me-portal__pay-acked-on mono">
                      {copy.toutAToiAckedOn(ackedDate)}
                    </span>
                  )}{' '}
                  {copy.toutAToiAckedBody}
                </p>
              </>
            ) : custodianState === 'ended' ? (
              <p className="me-portal__pay-custodian-body">{copy.custodianEndedBody}</p>
            ) : (
              <>
                <p className="me-portal__pay-custodian-body">{copy.toutAToiPitch}</p>
                <p className="me-portal__pay-custodian-body me-portal__pay-ack-intro">
                  {copy.toutAToiAckIntro}
                </p>
                <div className="me-portal__pay-ack-skills">
                  <div className="mono me-portal__pay-ack-skills-heading">
                    {copy.toutAToiSkillsHeading}
                  </div>
                  <ul className="me-portal__pay-ack-skills-list">
                    {copy.toutAToiSkills.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <label className="me-portal__pay-ack-checkbox">
                  <input
                    type="checkbox"
                    checked={ackChecked}
                    onChange={(e) => setAckChecked(e.target.checked)}
                    disabled={pending === 'acking'}
                  />
                  <span>{copy.toutAToiAckCheckbox}</span>
                </label>
                <div className="me-portal__pay-section-body">
                  <button
                    type="button"
                    className="me-portal__pay-btn me-portal__pay-btn--secondary"
                    onClick={onAckAllYours}
                    disabled={!ackChecked || pending !== 'idle'}
                  >
                    {pending === 'acking' ? copy.toutAToiAcking : copy.toutAToiConfirm}
                  </button>
                </div>
                {ackError && (
                  <p className="mono me-portal__pay-ack-error" role="alert" aria-live="assertive">
                    {copy.toutAToiAckError}
                  </p>
                )}
              </>
            )}
          </section>
        ) : null

        return decisionPending ? (
          <>
            {custodianSection}
            {allYoursSection}
          </>
        ) : (
          <>
            {allYoursSection}
            {custodianSection}
          </>
        )
      })()}
    </div>
  )
}
