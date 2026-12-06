import { DICT } from '../i18n'
import { Link, useSearchParams } from 'react-router-dom'
import type { Lang } from '../i18n'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { PAGE_FEATURE } from '../lib/features'
import { Surface } from '../components/Surface'
import { usePageMeta } from '../lib/usePageMeta'
import type { MagicLinkSuppressionReason } from '../lib/authContext'

const SUPPRESSION_REASONS: readonly MagicLinkSuppressionReason[] = [
  'complaint',
  'unsubscribed',
  'hard-bounce',
]
function isSuppressionReason(v: string | null): v is MagicLinkSuppressionReason {
  return v !== null && (SUPPRESSION_REASONS as readonly string[]).includes(v)
}

export function MagicLinkSent({ lang }: { lang: Lang }) {
  const t = DICT[lang].magicLinkSent
  const [search] = useSearchParams()
  const email = search.get('email') ?? ''
  const suppressedParam = search.get('suppressed')
  const suppressed = isSuppressionReason(suppressedParam) ? suppressedParam : null

  usePageMeta({ title: t.title, lang })

  return (
    <div className="app">
      <Header lang={lang} />
      <main id="main-content" className="page" data-feature={PAGE_FEATURE['page.magic-link-sent']}>
        <Surface as="section" className="page__panel magic-link">
          {/* Hand-drawn envelope mark that "lands" once on mount — celebrates
              the moment the link is in flight without being corny. Decorative,
              aria-hidden. Pairs with a 6-particle confetti burst keyframe. */}
          <div className="magic-link__mark" aria-hidden="true">
            <svg viewBox="0 0 80 64" className="magic-link__envelope" focusable="false">
              <rect
                x="6"
                y="12"
                width="68"
                height="44"
                rx="4"
                fill="var(--bg-card)"
                stroke="currentColor"
                strokeWidth="2.5"
              />
              <path
                d="M6 14 L40 38 L74 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M6 56 L30 34 M74 56 L50 34"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
            <span className="magic-link__spark magic-link__spark--1" />
            <span className="magic-link__spark magic-link__spark--2" />
            <span className="magic-link__spark magic-link__spark--3" />
            <span className="magic-link__spark magic-link__spark--4" />
            <span className="magic-link__spark magic-link__spark--5" />
            <span className="magic-link__spark magic-link__spark--6" />
          </div>
          <h1>{t.title}</h1>
          <p>{t.intro(email)}</p>
          <p className="magic-link__reassure">{t.reassure}</p>
          {suppressed ? (
            <p className="magic-link__fallback" role="alert">
              {t.suppressedReasons[suppressed]}
            </p>
          ) : (
            <p className="magic-link__fallback">{t.fallback}</p>
          )}
          <p>
            {/* Carry the email forward so a visitor who mistyped doesn't have
                to retype an address they already gave us two screens ago. */}
            <Link
              to={`${lang === 'en' ? '/en/login' : '/login'}${email ? `?email=${encodeURIComponent(email)}` : ''}`}
            >
              {t.again}
            </Link>
          </p>
        </Surface>
      </main>
      <Footer lang={lang} />
    </div>
  )
}
