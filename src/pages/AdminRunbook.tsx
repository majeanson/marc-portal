/**
 * /admin/runbook — operator's two-track runbook.
 *
 * Renders Track A (dev handoff) and Track B (user journey) side-by-side
 * via <RunbookParallel/>. Track B steps with a `dependsOn` link to Track A
 * get a red flag when their prerequisite is unchecked, making silent
 * handoff gaps visible.
 *
 * Per-step progress is browser-local (localStorage). The reset button
 * wipes every check in one shot.
 */

import { DICT } from '../i18n'
import type { Lang } from '../i18n'
import { RunbookParallel } from '../components/RunbookParallel'
import { clearAllProgress } from '../lib/runbook/useProgress'
import { usePageMeta } from '../lib/usePageMeta'

export function AdminRunbook({ lang }: { lang: Lang }) {
  const t = DICT[lang].adminRunbook

  usePageMeta({ title: t.title, lang })

  function onReset() {
    if (!window.confirm(t.resetConfirm)) return
    clearAllProgress()
    window.location.reload()
  }

  return (
    <article className="admin-runbook">
      <header className="admin-page__head admin-runbook__head">
        <div>
          <div className="section__eyebrow">{t.eyebrow}</div>
          <h1>{t.title}</h1>
          <p>{t.sub}</p>
        </div>
        <button type="button" className="runbook-reset mono" onClick={onReset}>
          ↺ {t.reset}
        </button>
      </header>

      <RunbookParallel lang={lang} />
    </article>
  )
}
