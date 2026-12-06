import { DICT } from '../i18n'
import type { Lang } from '../i18n'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { FeatureContinue } from '../components/FeatureContinue'
import { FeatureFolioLink } from '../components/FeatureFolioLink'
import { PAGE_FEATURE } from '../lib/features'
import { PAGE_FOLIOS } from '../lib/folios'
import { usePageMeta } from '../lib/usePageMeta'

export function Privacy({ lang }: { lang: Lang }) {
  const t = DICT[lang].privacy

  usePageMeta({ title: t.pageTitle, lang })

  return (
    <div className="app">
      <Header lang={lang} />
      <main id="main-content">
        <article className="section">
          <div className="section__inner privacy">
            <FeatureFolioLink feature={PAGE_FEATURE['page.privacy']} lang={lang} withDot>
              № {PAGE_FOLIOS.privacy}
            </FeatureFolioLink>
            <h1>{t.title}</h1>
            <p className="privacy__intro">{t.intro}</p>
            <p className="mono privacy__asof">{t.asOf}</p>
            {t.sections.map((s) => {
              // Derive an anchor id from the leading "N." in the heading, so
              // cross-references like "section 6" can link to it. Falls back
              // to undefined when the heading doesn't lead with a number.
              const m = /^(\d+)\./.exec(s.h)
              const id = m ? `section-${m[1]}` : undefined
              return (
                <section key={s.h} id={id} className="privacy__section">
                  <h2>{s.h}</h2>
                  {/* The body contains hand-curated <a>, <code>, <strong>, <em> tags only. */}
                  <p dangerouslySetInnerHTML={{ __html: s.p }} />
                </section>
              )
            })}
          </div>
        </article>
      </main>
      <FeatureContinue page="page.privacy" lang={lang} />
      <Footer lang={lang} />
    </div>
  )
}
