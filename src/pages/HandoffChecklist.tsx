import { DICT } from '../i18n'
import type { Lang } from '../i18n'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { FeatureContinue } from '../components/FeatureContinue'
import { FeatureFolioLink } from '../components/FeatureFolioLink'
import { SectionEyebrow } from '../components/SectionEyebrow'
import { PAGE_FOLIOS } from '../lib/folios'
import { PAGE_FEATURE } from '../lib/features'
import { usePageMeta } from '../lib/usePageMeta'

export function HandoffChecklist({ lang }: { lang: Lang }) {
  const t = DICT[lang].handoffChecklist
  const langPrefix = lang === 'fr' ? '' : '/en'

  usePageMeta({ title: t.pageTitle, description: t.metaDescription, lang })

  return (
    <div className="app" data-feature={PAGE_FEATURE['page.handoff-checklist']}>
      <Header lang={lang} />
      <main id="main-content">
        <article className="section">
          <div className="section__inner privacy handoff handoff--checklist">
            <a className="showcase-page__back" href={t.backHref}>
              {t.backLabel}
            </a>

            <header className="handoff__hero">
              <SectionEyebrow lang={lang} feature={PAGE_FEATURE['page.handoff-checklist']}>
                {t.eyebrow}
              </SectionEyebrow>
              <FeatureFolioLink
                feature={PAGE_FEATURE['page.handoff-checklist']}
                lang={lang}
                withDot
              >
                № {PAGE_FOLIOS.handoffChecklist}
              </FeatureFolioLink>
              <h1>{t.title}</h1>
              <p className="privacy__intro">{t.lead}</p>
              <p className="mono privacy__asof">{t.asOf}</p>
            </header>

            {/* 1 — The 5-step summary. This is what 90% of readers actually need. */}
            <section className="privacy__section handoff__section">
              <h2>{t.quickSummary.title}</h2>
              <p className="handoff__section-sub">{t.quickSummary.sub}</p>
              <ol className="handoff-steps">
                {t.quickSummary.steps.map((s) => (
                  <li key={s.h} className="handoff-steps__item">
                    <h3>{s.h}</h3>
                    <p>{s.p}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* 2 — Managed-mode parenthetical. */}
            <section className="privacy__section handoff__section">
              <h2>{t.managed.title}</h2>
              <p>{t.managed.body}</p>
            </section>

            {/* 3 — Dormancy. Kept visible (not collapsed) because it's the
                trust mechanism for managed mode and worth being prominent. */}
            <section className="privacy__section handoff__section">
              <h2>{t.dormancy.title}</h2>
              <p>{t.dormancy.lead}</p>
              {/* Trusted i18n string with <strong> + <code> — same pattern as
                  Privacy.tsx and FAQ.tsx. */}
              <p dangerouslySetInnerHTML={{ __html: t.dormancy.threshold }} />
              <ol className="handoff-steps">
                {t.dormancy.steps.map((s) => (
                  <li key={s.h} className="handoff-steps__item">
                    <h3>{s.h}</h3>
                    <p>{s.p}</p>
                  </li>
                ))}
              </ol>
              <p dangerouslySetInnerHTML={{ __html: t.dormancy.ending }} />
            </section>

            {/* 4 — Collapsed technical detail. Different audience (the next
                dev), so it's out of the way for the typical reader. */}
            <details className="handoff-tech">
              <summary>
                <span className="handoff-tech__title">{t.technical.title}</span>
                <span className="handoff-tech__marker mono" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="handoff-tech__lead">{t.technical.lead}</p>
              {t.technical.sections.map((s) => (
                <section key={s.h} className="handoff-tech__section">
                  <h3>{s.h}</h3>
                  <ol className="handoff-tech__steps">
                    {s.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </section>
              ))}
            </details>

            <section className="handoff__cta">
              <h2>{t.cta.title}</h2>
              <p>{t.cta.body}</p>
              <div className="handoff__cta-actions">
                <a href={t.backHref} className="link-btn mono">
                  {t.cta.back}
                </a>
                <a href={`${langPrefix}/intake`} className="hero__cta">
                  {t.cta.intake}
                </a>
              </div>
            </section>
          </div>
        </article>
      </main>
      <FeatureContinue page="page.handoff-checklist" lang={lang} />
      <Footer lang={lang} />
    </div>
  )
}
