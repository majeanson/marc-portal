import { DICT } from '../i18n'
import type { Lang } from '../i18n'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { FeatureContinue } from '../components/FeatureContinue'
import { FeatureFolioLink } from '../components/FeatureFolioLink'
import { PAGE_FEATURE } from '../lib/features'
import { PAGE_FOLIOS } from '../lib/folios'
import { usePageMeta } from '../lib/usePageMeta'

export function Tos({ lang }: { lang: Lang }) {
  const t = DICT[lang].tos

  usePageMeta({ title: t.pageTitle, lang })

  return (
    <div className="app">
      <Header lang={lang} />
      <main id="main-content">
        <article className="section">
          <div className="section__inner privacy">
            <FeatureFolioLink feature={PAGE_FEATURE['page.tos']} lang={lang} withDot>
              № {PAGE_FOLIOS.tos}
            </FeatureFolioLink>
            <h1>{t.title}</h1>
            <p className="privacy__intro">{t.intro}</p>
            <p className="mono privacy__asof">{t.asOf}</p>
            {t.sections.map((s) => {
              // Same anchor rule as Privacy.tsx: "N." in the heading becomes
              // #section-N so other pages can deep-link a clause.
              const m = /^(\d+)\./.exec(s.h)
              const id = m ? `section-${m[1]}` : undefined
              return (
                <section key={s.h} id={id} className="privacy__section">
                  <h2>{s.h}</h2>
                  {/* Hand-written <a> tags only; never feed user input through here. */}
                  <p dangerouslySetInnerHTML={{ __html: s.p }} />
                </section>
              )
            })}
          </div>
        </article>
      </main>
      <FeatureContinue page="page.tos" lang={lang} />
      <Footer lang={lang} />
    </div>
  )
}
