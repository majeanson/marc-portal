import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Lang } from '../i18n'
import { DICT } from '../i18n'
import { useAuth } from '../lib/authContext'
import { frPunct } from '../lib/frPunct'
import { getCapacityLive } from '../lib/sessionsApi'

export function Hero({ lang }: { lang: Lang }) {
  const t = DICT[lang].hero
  const { email, isAdmin } = useAuth()
  const langPrefix = lang === 'en' ? '/en' : ''
  const intakeHref = `${langPrefix}/intake`
  const sessionsHref = `${langPrefix}${isAdmin ? '/admin/inbox' : '/me'}`
  const questionHref = `${langPrefix}/question`
  const tier0Href = `${langPrefix}/tier-0`

  // Capacity-aware CTA + slot pill. `open` stays null until /api/capacity
  // answers — the "loading" state reads as a neutral "open for projects"
  // label and a not-at-cap CTA, which is the right side of the fence for a
  // hero that should never look broken on cold-start. Once the real numbers
  // land, the pill shows the actual count of open build slots (cap is 2).
  const [open, setOpen] = useState<number | null>(null)
  const [atCap, setAtCap] = useState<boolean>(false)
  // A genuine fetch failure (not just "still loading") used to be swallowed
  // silently, which left the pill showing t.slotOpenLoading forever — a
  // "loading" label is a fine placeholder for a request in flight, but it
  // reads as a claim ("open for projects") once it's clear the request
  // will never resolve. Track the failure explicitly so the render below
  // can stop showing it.
  const [capacityErrored, setCapacityErrored] = useState(false)
  useEffect(() => {
    let cancelled = false
    getCapacityLive()
      .then((c) => {
        if (cancelled) return
        setAtCap(c.atCap)
        setOpen(Math.max(0, c.activeCap - c.active))
      })
      .catch(() => {
        if (!cancelled) setCapacityErrored(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const ctaLabel = email ? t.ctaLoggedIn : atCap ? t.ctaWaitlist : t.cta
  // On error, hide the pill rather than guess. There's no accurate neutral
  // claim available (we don't know the real count or cap state), and
  // inventing an error message on the homepage hero would be a worse look
  // than silence — the primary CTA still works either way.
  const slotLabel = capacityErrored
    ? null
    : atCap
      ? t.slotFull
      : open === null
        ? t.slotOpenLoading
        : t.slotOpen(open)

  return (
    <section className="section hero" id="hero" aria-labelledby="hero-title">
      <div className="section__inner">
        {/* The h1 (LCP + SEO anchor) says what Marc does and the entry
            price. It used to be the empathy paragraph, but a stranger walk
            on a phone (2026-12) never learned what was on offer without
            scrolling. The empathy line now follows as the lede, ending on
            the italic closer that hands the eye to the CTA. */}
        <h1 id="hero-title" className="hero__manifesto">
          {frPunct(t.headline)}
        </h1>
        <p className="hero__closer-line">
          {t.body} <span className="hero__closer">{t.closer}</span>
        </p>

        {/* The free self-serve offer opens the Niveau 0 page. A quiet
            in-text link, not a second CTA: the intake button keeps the stage. */}
        <p className="hero__who">
          {frPunct(t.who)}{' '}
          <Link className="hero__who-link" to={tier0Href}>
            {t.whoFreeLink}
          </Link>
        </p>

        <div className="hero__actions">
          <Link className="hero__cta hero__cta--primary" to={intakeHref}>
            {ctaLabel}
          </Link>
          {slotLabel && (
            <span
              className={`hero__slot-pill mono${atCap ? ' hero__slot-pill--full' : ' hero__slot-pill--open'}`}
            >
              {slotLabel}
            </span>
          )}
          {/* Signed-in visitors get "my requests"; everyone else gets the
              no-account question page, for the visitor who isn't ready to
              open a request yet. One quiet link either way, so the CTA
              keeps the stage. */}
          {email ? (
            <Link className="hero__sessions-link mono" to={sessionsHref}>
              {t.mySessionsLink}
            </Link>
          ) : (
            <Link className="hero__sessions-link mono" to={questionHref}>
              {frPunct(t.askLink)}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
