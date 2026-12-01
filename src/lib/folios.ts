/**
 * Single source of truth for section + page folios — the Roman-numeral
 * marks shown in the top-right of each home section ("II", "III", …) and
 * the issue numbers on standalone pages ("№ 02", "№ 03", …).
 *
 * Why centralized: before this file existed every section/page hardcoded
 * its own folio inline, which drifted as sections were added or reordered
 * — FeaturedProjects rendered "III" while appearing second on the page;
 * Testimonials rendered "VIII" while appearing before FAQ (which rendered
 * "VII"). The two folios were drifting because each component "remembered"
 * its number from before the last reshuffle.
 *
 * Folio policy (decided 2026-05 standardization pass):
 *   - **Content pages** get a sequential PAGE_FOLIOS entry. Home through
 *     Map below — the "issues" of the magazine.
 *   - **Functional flows** do NOT get folios. These are forms and
 *     account-state surfaces (Intake, Login, MagicLinkSent, MePortal,
 *     SessionPage, PublicAdvancements, Vouch form, Engagement).
 *     A folio on a form would feel like flair on a tax return.
 *   - **Admin surfaces** never get folios — they're operator tools, not
 *     publication content.
 *
 * How to use:
 *
 *   import { HOME_FOLIOS } from '../lib/folios'
 *   <div className="section__folio">{HOME_FOLIOS.pricing}</div>
 *
 *   import { PAGE_FOLIOS } from '../lib/folios'
 *   <PageMast folio={`№ ${PAGE_FOLIOS.journey} — le parcours`} ... />
 *
 * Updating: when you reorder sections, just renumber the values in
 * HOME_FOLIOS — every section component reads from here, so the rendered
 * marks update everywhere on the next deploy. Pricing's asOf disclaimer
 * also derives its folio prefix from HOME_FOLIOS.pricing so the section
 * header and the disclaimer never drift apart.
 *
 * Hero is intentionally absent from HOME_FOLIOS: it uses a magazine-style
 * "cover folio" (`№ 01 — Marc, dev québécois`) defined in i18n alongside
 * the descriptive subtitle. The numeric `home: '01'` below mirrors that
 * for surfaces that need the bare number (e.g. the /carte atlas badge).
 */

/**
 * Home page section folios. Order MUST match <Home /> render order.
 * Currently: Hero (cover, № 01) → Featured → How → About → Vibe →
 * BringAnything → Pricing → Testimonials → FAQ.
 *
 * Vibe + BringAnything sit before Pricing — the visitor self-qualifies
 * ("is this for me?") before the numbers, so the funnel reads
 * qualify → reassure → price → act.
 *
 * Testimonials self-hides until at least one vouch is approved (and on a
 * fetch error). FAQ's folio therefore depends on it: read it through
 * `faqFolio()` below, never `HOME_FOLIOS.faq` directly.
 */
export const HOME_FOLIOS = {
  featured: 'II',
  how: 'III',
  about: 'IV',
  vibe: 'V',
  bringAnything: 'VI',
  pricing: 'VII',
  testimonials: 'VIII',
  faq: 'IX',
} as const

export type HomeFolioKey = keyof typeof HOME_FOLIOS

/**
 * FAQ's folio, given whether the Testimonials section is on the page.
 *
 * Why: Testimonials returns null with zero approved vouches, so a static
 * 'IX' made the live home read VII → IX with a hole where VIII should be.
 * When Testimonials is absent, FAQ takes over its slot. The numerals stay
 * in HOME_FOLIOS; this only picks between the two existing entries.
 */
export function faqFolio(testimonialsShown: boolean): string {
  return testimonialsShown ? HOME_FOLIOS.faq : HOME_FOLIOS.testimonials
}

/**
 * Standalone-page folios in the "magazine issue" format (`№ XX`).
 * Sequence — content pages, intended reading order:
 *   00 tier0     (the free first chat — the entry)
 *   01 home      (the cover / landing)
 *   02 projects  (the gallery)
 *   03 vouches   (testimonials)
 *   04 journey   (visitor's path explained)
 *   05 meta      (under the hood — the portal's own features)
 *   06 handoff   (how it ends — buyer guide)
 *   07 handoffChecklist (companion to handoff — executable list)
 *   08 privacy   (Loi 25 visitor statement)
 *   09 pia       (companion to privacy — PIA)
 *   10 map       (the carte / atlas — meta-meta)
 *   11 atelier   (the workshop — design system + visual-baseline gallery)
 *   14 tos       (terms of service — companion to privacy)
 *
 * When adding a new content page, take the next sequential number; don't
 * recycle. When adding a functional flow (form, portal surface), DO NOT
 * add it here — see the policy in this file's header doc.
 */
export const PAGE_FOLIOS = {
  tier0: '00',
  home: '01',
  projects: '02',
  vouches: '03',
  journey: '04',
  meta: '05',
  handoff: '06',
  handoffChecklist: '07',
  privacy: '08',
  pia: '09',
  map: '10',
  atelier: '11',
  passage: '12',
  dossier: '13',
  tos: '14',
} as const

export type PageFolioKey = keyof typeof PAGE_FOLIOS
