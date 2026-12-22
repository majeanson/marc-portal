import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Lang } from '../i18n'
import { DICT } from '../i18n'
import { useLangSwitch } from '../lib/useLangSwitch'
import { FeatureDot } from './FeatureDot'
import { StudioSign } from './StudioSign'
import { PAGE_FEATURE } from '../lib/features'

function formatBuildDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  // Format in Quebec time, fixed — NOT the visitor's local timezone. The
  // build date is a fact about the deploy, not a visitor-relative value, so a
  // fixed zone keeps the prerendered snapshot and the re-rendered page showing
  // one stable string instead of flashing from the build machine's zone to the
  // visitor's.
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d)
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  return `${part('year')}-${part('month')}-${part('day')} ${part('hour')}:${part('minute')}`
}

export function Footer({ lang }: { lang: Lang }) {
  const t = DICT[lang].footer
  const buildDate = formatBuildDate(__COMMIT_DATE__)
  // Share affordance, collapsed into the footer per R3 design pass: the
  // standalone ShareSite section above the footer was a CTA stacked on the
  // final CTA, and the lower-energy "share" action was getting the louder
  // visual treatment. Footer line keeps the affordance reachable without
  // competing with the primary "describe your problem" click.
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle')
  function flashShareState(state: 'copied' | 'failed') {
    setShareState(state)
    setTimeout(() => setShareState('idle'), 2200)
  }
  async function onShare() {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}${lang === 'en' ? '/en' : '/'}`
        : lang === 'en'
          ? '/en'
          : '/'
    const data: ShareData = { title: 'marc.portal', text: t.share.nativeText, url }
    const nav = typeof navigator !== 'undefined' ? navigator : null
    if (nav?.share && (!nav.canShare || nav.canShare(data))) {
      try {
        await nav.share(data)
        return
      } catch (err) {
        // User-dismissed sheet (AbortError): silent. Other errors fall
        // through to clipboard so the link still goes somewhere.
        if (err instanceof Error && err.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      flashShareState('copied')
    } catch {
      /* Clipboard blocked (insecure context, permissions policy, an in-app
         browser that never exposes it). This used to be a silent no-op, so
         the tap looked dead: the visitor had no way to know nothing was
         copied. Say so, and point at the address bar, which always works. */
      flashShareState('failed')
    }
  }
  const { frHref, enHref, onLangSwitch } = useLangSwitch(lang)
  const otherLangHref = lang === 'fr' ? enHref : frHref
  const otherLangCode = lang === 'fr' ? 'en' : 'fr'
  // The footer keeps exactly one navigational link — the site map. It's the
  // atlas every other surface (privacy, PIA, handoff, meta, vouches, passage)
  // is reachable from, grouped + categorised there. Listing all of them in the
  // footer too was redundant chrome; the map is the single entry point.
  const mapHref = lang === 'fr' ? '/carte' : '/en/map'
  const intakeHref = lang === 'fr' ? '/intake' : '/en/intake'
  const questionHref = lang === 'fr' ? '/question' : '/en/question'
  return (
    <footer className="site-footer">
      <div className="site-footer__flourish" aria-hidden="true" />
      <div className="site-footer__inner">
        <StudioSign lang={lang} />
        {/* "Contact" has two doors and no mailbox: a one-off question (no
            account, answered by email) and a request (the real channel). */}
        <p className="site-footer__line">
          {t.contact.pre}
          <Link to={questionHref} className="site-footer__contact-link">
            {t.contact.link}
          </Link>
          {t.contact.mid}
          <Link to={intakeHref} className="site-footer__contact-link">
            {t.contact.link2}
          </Link>
          {t.contact.post}
        </p>
        <p className="site-footer__line site-footer__share-line mono">
          {t.share.pre}{' '}
          <button type="button" onClick={onShare} className="site-footer__share-link">
            {shareState === 'copied'
              ? t.share.copied
              : shareState === 'failed'
                ? t.share.failed
                : `→ ${t.share.copy}`}
          </button>
          {/* Separate live region: aria-live on the control itself is read
              inconsistently (some readers skip changes on the focused
              element), and a region that exists before the change is the one
              they reliably announce. */}
          <span className="sr-only" role="status" aria-live="polite">
            {shareState === 'copied'
              ? t.share.copied
              : shareState === 'failed'
                ? t.share.failed
                : ''}
          </span>
        </p>
        <p className="site-footer__line site-footer__pages">
          <span className="site-footer__pages-eyebrow">{t.legal}</span>
          {/* One link only: the site map. Its feature dot is a shortcut to
              /carte?feature=X — the colour you see in the footer is the colour
              you find in the atlas. Every other page (privacy, PIA, handoff,
              meta, vouches, passage) is categorised inside the map. */}
          <span className="site-footer__page">
            <FeatureDot feature={PAGE_FEATURE['page.map-page']} lang={lang} />
            <Link to={mapHref}>{t.mapLabel}</Link>
          </span>
        </p>
        <p className="site-footer__line site-footer__line--meta">
          <span>{t.copyright}</span>
          <span className="site-footer__dot" aria-hidden="true">
            ·
          </span>
          <span
            className="site-footer__build"
            title={`commit ${__COMMIT_HASH__} · ${__COMMIT_DATE__}`}
          >
            build {buildDate} · {__COMMIT_HASH__}
          </span>
          <span className="site-footer__dot" aria-hidden="true">
            ·
          </span>
          {/* Lang-switch sits on the meta line now — a hand-drawn arrow, not a
              plain link. Reuses useLangSwitch so it sets the same mp_lang
              cookie + View-Transition the header switch uses. */}
          <a
            href={otherLangHref}
            onClick={(e) => onLangSwitch(e, otherLangCode)}
            className="site-footer__lang"
            aria-label={t.otherLangAria}
          >
            <svg
              className="site-footer__lang-arrow"
              viewBox="0 0 60 18"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M 4 9 Q 18 6 32 10 Q 42 12 52 9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M 46 4 L 54 9 L 46 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="site-footer__lang-label mono">{DICT[lang].langSwitchLabel}</span>
          </a>
        </p>
      </div>
    </footer>
  )
}
