import { useEffect, useState } from 'react'
import { Link, useViewTransitionState } from 'react-router-dom'
import type { Lang } from '../i18n'
import { DICT } from '../i18n'
import { formatDate } from '../lib/format'
import { HOME_FOLIOS } from '../lib/folios'
import { listPublicProjects, type PublicProject } from '../lib/sessionsApi'
import { readProjectsSeed } from '../lib/prerenderSeed'
import { ProjectCardPreview } from './ProjectCardPreview'
import { SectionEyebrow } from './SectionEyebrow'
import { HomeDrillCard } from './HomeDrillCard'
import { HOME_SECTION_FEATURE, PAGE_FEATURE } from '../lib/features'

export const FEATURED_LIMIT = 3

export function FeaturedProjects({ lang }: { lang: Lang }) {
  const t = DICT[lang].featured
  const langPrefix = lang === 'en' ? '/en' : ''
  const intakeHref = `${langPrefix}/intake`
  const galleryHref = `${langPrefix}/projects`
  // Seeded from the prerender's build-time snapshot when present (see
  // lib/prerenderSeed.ts): first render = cards = the prerendered HTML.
  // The effect below still fetches live data over it.
  const [projects, setProjects] = useState<PublicProject[] | null>(
    () => readProjectsSeed()?.slice(0, FEATURED_LIMIT) ?? null,
  )
  const [errored, setErrored] = useState(false)

  useEffect(() => {
    let cancelled = false
    listPublicProjects()
      .then((r) => {
        if (cancelled) return
        setProjects(r.projects.slice(0, FEATURED_LIMIT))
      })
      .catch(() => {
        if (!cancelled) setErrored(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Threshold: surface the section only when there are FEATURED_LIMIT
  // (3) cards. A 1- or 2-card strip breaks the page rhythm — a thin
  // gap between Hero and How that says "this is half-built". Below the
  // threshold we render the same empty-state panel as the zero-projects
  // branch, so the visitor still sees the invitation to write.
  const hasProjects = projects !== null && projects.length >= FEATURED_LIMIT
  const isLoading = projects === null && !errored
  const isEmpty = projects !== null && projects.length < FEATURED_LIMIT
  const feature = HOME_SECTION_FEATURE['featured']

  return (
    <section
      className="section featured-projects section--editorial"
      id="featured"
      data-feature={feature}
    >
      <div className="section__inner">
        <header className="section__head">
          <div className="section__folio mono" aria-hidden="true">
            {HOME_FOLIOS.featured}
          </div>
          <SectionEyebrow lang={lang} feature={feature}>
            {t.eyebrow}
          </SectionEyebrow>
          <h2 className="section__display">{t.title}</h2>
          <p className="featured-projects__sub section__lead">{t.sub}</p>
        </header>

        {isLoading && (
          <>
            {/* Skeleton mirrors the real 3-card grid so the loading paint and
                the eventual cards share the exact silhouette — content fills
                in over the placeholders with no layout jump. The prerender
                normally skips this state entirely: scripts/prerender.mjs
                injects a projects seed (lib/prerenderSeed.ts), so the first
                render is already the cards. The skeleton remains the boot
                state in dev and whenever the build-time seed fetch failed —
                the prerender then falls back to holding the API request
                pending so the snapshot captures this skeleton, matching
                React's seedless first render. */}
            <p className="featured-projects__loading-sr" role="status">
              {t.loading}
            </p>
            <ul className="projects__grid featured-projects__grid" aria-hidden="true">
              {Array.from({ length: FEATURED_LIMIT }, (_, i) => (
                <li key={i} className="surface project-card project-card--skeleton">
                  <div className="project-card__preview project-card__preview--skeleton" />
                  <div className="project-card__skeleton-body">
                    <span className="skeleton-bar skeleton-bar--meta" />
                    <span className="skeleton-bar skeleton-bar--title" />
                    <span className="skeleton-bar skeleton-bar--text" />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {hasProjects && projects && (
          <>
            <ul className="projects__grid featured-projects__grid">
              {projects.map((p) => (
                <FeaturedCard key={p.id} project={p} lang={lang} langPrefix={langPrefix} />
              ))}
              {/* The strip always closes on an open slot: three real builds
                  plus a standing invitation as the 4th cell. It reads as an
                  empty seat at the table, not a missing project, and routes
                  straight to intake so a visitor who likes the work has a
                  one-click way to put their own idea in the queue. */}
              <InviteCard lang={lang} href={intakeHref} />
            </ul>
            {/* Shared "go deeper" card — same pattern as #how and
                #testimonials so every section with a dedicated full page
                offers the visitor the same affordance. */}
            <HomeDrillCard
              lang={lang}
              feature={PAGE_FEATURE['page.projects']}
              href={galleryHref}
              eyebrow={t.galleryCard.eyebrow}
              title={t.galleryCard.title}
              body={t.galleryCard.body}
              cta={t.galleryCard.cta}
            />
          </>
        )}

        {isEmpty && (
          <div className="featured-projects__empty">
            <p className="featured-projects__empty-title">{t.emptyTitle}</p>
            <p className="featured-projects__empty-body">{t.emptyBody}</p>
            <Link className="featured-projects__empty-cta" to={intakeHref}>
              {t.emptyCta}
            </Link>
          </div>
        )}

        {errored && (
          <div className="featured-projects__empty">
            <p className="featured-projects__empty-title">{t.errorTitle}</p>
            <p className="featured-projects__empty-body">{t.errorBody}</p>
            <Link className="featured-projects__empty-cta" to={galleryHref}>
              {t.seeAll}
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

function InviteCard({ lang, href }: { lang: Lang; href: string }) {
  const t = DICT[lang].featured.inviteCard
  return (
    <li className="featured-projects__invite">
      <Link className="featured-projects__invite-link" to={href}>
        <span className="featured-projects__invite-mark mono" aria-hidden="true">
          +
        </span>
        <h3 className="featured-projects__invite-title">{t.title}</h3>
        <span className="featured-projects__invite-cta mono">{t.cta}</span>
      </Link>
    </li>
  )
}

function FeaturedCard({
  project,
  lang,
  langPrefix,
}: {
  project: PublicProject
  lang: Lang
  langPrefix: string
}) {
  const t = DICT[lang].featured
  const shareHref = `${langPrefix}/share/${project.id}`
  const buildHref = project.currentBuild?.buildUrl
    ? `${project.currentBuild.buildUrl}${project.currentBuild.iframePath ?? ''}`
    : null
  // EN strip reads the _en twin; null falls back to FR (FR-only siblings).
  const title = (lang === 'en' ? (project.titleEn ?? project.title) : project.title) || t.untitled
  const tagline = lang === 'en' ? (project.taglineEn ?? project.tagline) : project.tagline
  const isTransitioning = useViewTransitionState(shareHref)
  const cardStyle = isTransitioning ? { viewTransitionName: 'project-detail' } : undefined
  return (
    <li className="surface project-card" style={cardStyle}>
      {/* No aria-label: a title-only label dropped the date, tier and build
          text the card shows, failing WCAG 2.5.3 (axe 4.14). The content is
          the name, same as the cards on /projets. */}
      <Link to={shareHref} className="project-card__link" viewTransition>
        <ProjectCardPreview
          buildHref={buildHref}
          title={title}
          sessionId={project.id}
          lang={lang}
          previewViewport={project.currentBuild?.previewViewport ?? null}
        />
        <div className="project-card__head">
          <span className="project-card__date mono">{formatDate(project.showcasedAt, lang)}</span>
          <span className="project-card__head-right">
            {project.tier !== null && (
              <span className={`project-card__tier mono project-card__tier--t${project.tier}`}>
                {t.tierPrefix} {project.tier}
              </span>
            )}
            <span className={`project-card__status mono project-card__status--${project.status}`}>
              {project.status}
            </span>
          </span>
        </div>
        <h3 className="project-card__title">{title}</h3>
        {tagline && <p className="project-card__tagline">{tagline}</p>}
        {project.currentBuild ? (
          <div className="project-card__build">
            <span className="mono project-card__build-eyebrow">{t.currentBuildLabel}</span>
            <span className="project-card__build-name">{project.currentBuild.label}</span>
          </div>
        ) : (
          <div className="project-card__build project-card__build--none">
            <span className="mono project-card__build-eyebrow">{t.noBuildYet}</span>
          </div>
        )}
      </Link>
      {/* Every card's build link says the same « Essayer l'app ↗ », so a
          screen-reader link list read it 3 times here (9 on /projets) with
          no way to tell which app each one opens. The title rides along as
          sr-only text after the visible label, not an aria-label: axe's
          label-in-name rule wants the visible words at the start of the
          name, and .sr-only is absolutely positioned, so nothing moves. */}
      {buildHref && (
        <a
          className="project-card__build-link mono"
          href={buildHref}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          {t.openBuild}
          <span className="sr-only">
            {t.openBuildSep}
            {title}
          </span>
        </a>
      )}
    </li>
  )
}
