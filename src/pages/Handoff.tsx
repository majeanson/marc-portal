import type { Lang } from '../i18n'
import { DICT } from '../i18n'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { FeatureContinue } from '../components/FeatureContinue'
import { PageMast } from '../components/PageMast'
import { SectionEyebrow } from '../components/SectionEyebrow'
import { PAGE_FEATURE } from '../lib/features'
import { usePageMeta } from '../lib/usePageMeta'

/**
 * Bilingual page explaining the two ownership modes offered at engagement close
 * ("Tout à toi" vs "Je m'en occupe"). The FAQ promise that the visitor never
 * gets locked in lives here in operational detail: what gets transferred, the
 * closing ritual, the dormancy kill-switch that makes the managed mode honest.
 * Linked from Footer, Pricing Tier 2 addendum, and About.
 */

export function Handoff({ lang }: { lang: Lang }) {
  const t = DICT[lang].handoff
  const langPrefix = lang === 'fr' ? '' : '/en'

  usePageMeta({ title: t.pageTitle, description: t.metaDescription, lang })

  return (
    <div className="app" data-feature={PAGE_FEATURE['page.handoff']}>
      <Header lang={lang} />
      <main id="main-content">
        <article className="section">
          <div className="section__inner privacy handoff">
            <PageMast
              folio={t.folio}
              stampLabel={t.stampLabel}
              stampSub={t.stampSub}
              back={{ href: lang === 'fr' ? '/' : '/en', label: t.backHome }}
              feature={PAGE_FEATURE['page.handoff']}
              lang={lang}
            >
              <SectionEyebrow lang={lang} feature={PAGE_FEATURE['page.handoff']}>
                {t.eyebrow}
              </SectionEyebrow>
              <h1>{t.title}</h1>
              <p className="privacy__intro">{t.lead}</p>
              <p className="mono privacy__asof">{t.asOf}</p>
            </PageMast>

            <section className="handoff__modes">
              <h2>{t.modes.title}</h2>
              <p className="handoff__section-sub">{t.modes.sub}</p>
              <div className="handoff-modes-grid">
                {t.modes.items.map((m, i) => (
                  <article
                    key={m.name}
                    id={'id' in m ? m.id : undefined}
                    className={`surface handoff-mode${i === 0 ? ' handoff-mode--default' : ' handoff-mode--managed'}`}
                  >
                    <div className="handoff-mode__eyebrow mono">{m.eyebrow}</div>
                    <h3 className="handoff-mode__name">{m.name}</h3>
                    <p className="handoff-mode__lead">{m.lead}</p>
                    <ul className="handoff-mode__bullets">
                      {m.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                    {m.skills && (
                      <div className="handoff-mode__skills-block">
                        <p className="handoff-mode__skills-intro">{m.skillsIntro}</p>
                        <p className="handoff-mode__skills-heading mono">{m.skillsHeading}</p>
                        <ul className="handoff-mode__skills">
                          {m.skills.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="handoff-mode__cost mono">{m.cost}</p>
                    <p className="handoff-mode__autonomy">{m.autonomy}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="privacy__section handoff__section">
              <h2>{t.assets.title}</h2>
              <p className="handoff__section-sub">{t.assets.sub}</p>
              <dl className="handoff-assets">
                {t.assets.items.map((a) => (
                  <div key={a.h} className="handoff-assets__row">
                    <dt>{a.h}</dt>
                    <dd>{a.p}</dd>
                  </div>
                ))}
              </dl>
              <p className="handoff__checklist-link">
                <a href={`${langPrefix}/handoff/checklist`} className="link-btn mono">
                  {t.checklistLink}
                </a>
              </p>
            </section>

            <section className="privacy__section handoff__section">
              <h2>{t.ritual.title}</h2>
              <p className="handoff__section-sub">{t.ritual.sub}</p>
              <ol className="handoff-steps">
                {t.ritual.steps.map((s) => (
                  <li key={s.h} className="handoff-steps__item">
                    <h3>{s.h}</h3>
                    <p>{s.p}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="privacy__section handoff__section">
              <h2>{t.dormancy.title}</h2>
              <p>{t.dormancy.body}</p>
            </section>

            <section className="privacy__section handoff__section">
              <h2>{t.faqs.title}</h2>
              <div className="handoff-faqs">
                {t.faqs.items.map((qa) => (
                  <details key={qa.q} className="handoff-faqs__item">
                    <summary>{qa.q}</summary>
                    <p>{qa.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className="handoff__cta">
              <h2>{t.cta.title}</h2>
              <p>{t.cta.body}</p>
              <div className="handoff__cta-actions">
                <a href={`${langPrefix}/intake`} className="hero__cta">
                  {t.cta.intakeCta}
                </a>
                <a href={`${langPrefix}/#pricing`} className="link-btn mono">
                  {t.cta.pricingCta}
                </a>
                <a href={lang === 'fr' ? '/parcours' : '/en/journey'} className="link-btn mono">
                  {t.cta.journeyCta}
                </a>
              </div>
            </section>
          </div>
        </article>
      </main>
      <FeatureContinue page="page.handoff" lang={lang} />
      <Footer lang={lang} />
    </div>
  )
}
