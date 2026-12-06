// feat-fleet-foundation
// Edge middleware: every request to a Pages Function passes through here.
// Resolves the Host header to a Tenant, attaches it to ctx.data, and rejects
// unknown hosts with 404. Static asset serving (handled by Pages directly,
// not Functions) is not affected — only API/SSR paths run through this.
//
// What this middleware does NOT do:
//   - Inject the per-tenant theme into HTML responses. The SPA fetches the
//     resolved tenant via /api/tenant on mount and applies the theme client-
//     side (acceptable for v1; SSR theme injection comes later).
//   - Auth scoping. That's per-handler. The middleware only guarantees
//     ctx.data.tenant exists when the handler runs.
//
// Dev: localhost:5173 (Vite) doesn't route through this — Vite serves static
// assets and proxies /api to the Functions runtime. The middleware is exercised
// in `wrangler pages dev` and in production.

import { currentEmail, requireCsrf } from './_lib/auth'
import { isAdmin } from './_lib/env'
import { isProbePath } from './_lib/probePaths'
import { captureWorkerException } from './_lib/sentry'
import { resolveTenant, type Tenant } from './_lib/tenant'

interface Env {
  DB: D1Database
  ADMIN_EMAILS?: string
  SESSION_SECRET?: string
  RESEND_API_KEY?: string
}

// State-changing /api/* requests are CSRF-gated centrally (see verifyCsrf in
// functions/_lib/auth.ts). These paths are exempt because they either don't
// have a user cookie to forge (logout / request-link / digest) or carry their
// own out-of-band auth (digest uses X-Digest-Token).
const CSRF_EXEMPT_PATHS: ReadonlySet<string> = new Set([
  '/api/auth/logout',
  '/api/auth/request-link',
  '/api/admin/digest',
  // Stripe → us. Auth is the HMAC over the raw body (Stripe-Signature header).
  // There is no visitor cookie to forge here — Stripe is the caller.
  '/api/payments/webhook',
  // Unauth public submission. Matches the /api/auth/request-link pattern:
  // pre-auth, no cookie to ride on, abuse is gated by IP + email rate limits.
  '/api/vouches',
  // « Pose une question »: anonymous by design (the point is not needing an
  // account), so no cookie to double-submit. Same defence as /api/vouches:
  // per-email and per-IP rate limits, plus the question is stored before it is
  // mailed. Nothing in the response depends on the caller.
  '/api/questions',
  // Intake voice-note transcription. The intake form is open to anonymous
  // visitors, who never receive an mp_csrf cookie — so, like /api/vouches,
  // this is exempt and abuse is bounded by a per-IP rate limit instead. The
  // audio is transcribed and discarded; nothing is stored.
  '/api/intake/transcribe',
  // Resend → us. Auth is the Svix-style signature over the raw body
  // (svix-id + svix-timestamp + svix-signature headers). No visitor cookie
  // to forge; the secret is shared between Resend Dashboard and our
  // RESEND_WEBHOOK_SECRET env var. Same shape as the Stripe webhook above.
  '/api/webhooks/resend',
  // One-click unsubscribe (RFC 8058). POST'd by Gmail / Outlook from the
  // List-Unsubscribe-Post header; no visitor cookie is involved. Auth is
  // the stateless HMAC token in the URL — signed over the recipient email
  // with SESSION_SECRET. The worst CSRF could do is unsubscribe an
  // already-known address, which requires the token anyway.
  '/api/unsubscribe',
])

const SAFE_METHODS: ReadonlySet<string> = new Set(['GET', 'HEAD', 'OPTIONS'])

// Augment the Pages Functions context with our tenant data so handlers can
// `const tenant = ctx.data.tenant` with full typing.
declare global {
  interface PagesContextData {
    tenant?: Tenant
  }
}

/**
 * Cookie name carrying the visitor's chosen language. Read by the locale
 * redirect (below) to honor a previous explicit choice; cleared if absent.
 */
const LANG_COOKIE_NAME = 'mp_lang'

function parseLangCookie(request: Request): 'fr' | 'en' | null {
  const header = request.headers.get('Cookie')
  if (!header) return null
  for (const part of header.split(';')) {
    const [k, ...rest] = part.trim().split('=')
    if (k === LANG_COOKIE_NAME) {
      const v = rest.join('=')
      if (v === 'fr' || v === 'en') return v
    }
  }
  return null
}

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const url = new URL(ctx.request.url)
  const host = url.host.toLowerCase()

  // First-visit locale redirect. Only fires on the bare root (`/`) so we
  // don't surprise users who deep-link into an FR page. FR is the default
  // landing — the Québec-first pitch is the whole point; the EN path is a
  // choice the visitor makes in the header menu, never a prompt we push
  // (the one-time nudge banner was removed 2026-10-15 by Marc's call). The
  // only thing that redirects away from FR is an explicit prior choice via
  // the language switcher (mp_lang=en cookie). Accept-Language is
  // intentionally NOT consulted here.
  if (url.pathname === '/' && ctx.request.method === 'GET') {
    const cookieLang = parseLangCookie(ctx.request)
    if (cookieLang === 'en') {
      return new Response(null, {
        status: 302,
        headers: { Location: `/en${url.search}${url.hash}` },
      })
    }
  }

  // Scanner probes (/.env, /wp-admin/…, /x.php~) would otherwise fall through
  // to the SPA fallback and get a 200 copy of the homepage. Answer them with
  // the same terse 404 as an unknown host, before the D1 tenant lookup so a
  // probe costs nothing. See functions/_lib/probePaths.ts for what matches
  // and why it's a deny-list. no-store: a cached 404 on a path we later
  // un-match would outlive the fix.
  if (isProbePath(url.pathname)) {
    return new Response('Not found.', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    })
  }

  // The middleware fires on every Functions invocation, including /api/*.
  // We always resolve the tenant — handlers that don't care can ignore it.
  // Resolve the tenant from D1. If the tenants table doesn't exist yet
  // (migration 0002 not applied to this environment), we let the request
  // through *without* a tenant attached. Legacy handlers gracefully fall
  // back to their pre-fleet behavior; handlers that strictly require a
  // tenant (admin/*) call requireTenant and 500 cleanly. This keeps the
  // public site working during the migration deploy window.
  let tenant: Tenant | null
  try {
    tenant = await resolveTenant(ctx.env.DB, host)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    // Match ONLY the missing-table signal — the pre-migration window where
    // 0002 hasn't created tenants/tenant_domains yet. This used to also accept
    // any message containing "tenants", which was too broad: a real D1 error
    // that merely mentions the table (a constraint failure, a locked DB that
    // names the table) would be swallowed as "pre-migration" and the request
    // served tenant-less — silently bypassing the unknown-host 404 and the
    // frozen-tenant 503. A genuine error must surface (rethrow → Sentry → 500),
    // not quietly degrade tenancy.
    if (/no such table/.test(msg)) {
      // Pre-migration fall-through. Logged once for visibility.
      console.warn('tenancy not yet migrated; legacy handlers in use', { host })
      return ctx.next()
    }
    throw err
  }

  if (!tenant) {
    // Migration is applied but this Host isn't registered. Unknown host:
    // terse 404, no tenant info leaked.
    return new Response('Not found.', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    })
  }

  if (tenant.status === 'frozen') {
    // Buyer's app is paused (non-payment, abuse, operator action). Stay terse —
    // the buyer's own admin can show a richer screen via their own surface.
    return new Response('This app is currently paused.', {
      status: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    })
  }

  ;(ctx.data as PagesContextData).tenant = tenant

  // CSRF gate. State-changing /api/* requests must carry a token that matches
  // their mp_csrf cookie. Browsers don't let foreign origins read the cookie,
  // so an attacker can drive the browser to send it but can't echo it in a
  // header. Skip on safe methods, the explicit exempt list, and non-API paths.
  const isApi = url.pathname.startsWith('/api/')
  if (isApi && !SAFE_METHODS.has(ctx.request.method) && !CSRF_EXEMPT_PATHS.has(url.pathname)) {
    const csrfBlock = requireCsrf(ctx.request)
    if (csrfBlock) return csrfBlock
  }

  // Run the downstream handler, but wrap it so any throw (D1 outage, JSON
  // parse explosion, unhandled exception in a handler) reports to Sentry
  // with the request context before we rethrow it. Catching here is the
  // single chokepoint — handlers don't each need to remember to wrap.
  let response: Response
  try {
    response = await ctx.next()
  } catch (err) {
    let email: string | null = null
    let admin = false
    if (ctx.env.SESSION_SECRET) {
      try {
        email = await currentEmail(ctx.request, ctx.env.SESSION_SECRET)
        // Loi 25: only attach the email when the visitor IS the operator
        // (Marc). For everyone else, captureWorkerException drops the
        // email and Sentry events stay anonymous. See docs/loi-25-pia.md.
        if (email && ctx.env.ADMIN_EMAILS) {
          admin = isAdmin(
            { ADMIN_EMAILS: ctx.env.ADMIN_EMAILS } as Parameters<typeof isAdmin>[0],
            email,
          )
        }
      } catch {
        // Failure to resolve the email shouldn't block error reporting.
      }
    }
    captureWorkerException(err, {
      request: ctx.request,
      email,
      isAdmin: admin,
      op: url.pathname,
    })
    throw err
  }

  // Crawler-correct OG injection: SPA ships a single index.html with the FR
  // OG image hardcoded; for /en/* requests we swap to og-image-en.png, and
  // for /share/:id (or /en/share/:id) we point at the dynamic /og/share/:id
  // endpoint so the social card reflects the specific project. Bot scrapers
  // never run JS, so this rewrite is the only way they see the right card.
  return rewriteOgTags(response, url, await shareProjectTitle(ctx.env.DB, url.pathname))
}

/** Showcase title for /share/:id, so the tab and the link preview say
 *  « Babillard » instead of the generic « Avancées du build ». Bot scrapers
 *  never run the SPA, so this has to happen at the edge, like the OG image.
 *  Null for any other path, an unknown/unshowcased id, or a failed lookup:
 *  the preview just stays generic. The catch is deliberate and narrow, a
 *  title is not worth failing a page load over (and a missing D1 on a
 *  pre-migration env is already handled above). */
async function shareProjectTitle(
  db: D1Database | undefined,
  path: string,
): Promise<{
  fr: string
  en: string
} | null> {
  const m = /^\/(?:en\/)?share\/([A-Za-z0-9_-]{6,})\/?$/.exec(path)
  if (!m || !db) return null
  try {
    const row = await db
      .prepare(
        `SELECT showcase_title, showcase_title_en FROM sessions
          WHERE id = ? AND showcased_at IS NOT NULL AND deleted_at IS NULL`,
      )
      .bind(m[1])
      .first<{ showcase_title: string | null; showcase_title_en: string | null }>()
    const fr = row?.showcase_title?.trim()
    if (!fr) return null
    return { fr, en: row?.showcase_title_en?.trim() || fr }
  } catch {
    return null
  }
}

function rewriteOgTags(
  response: Response,
  url: URL,
  shareTitle: { fr: string; en: string } | null,
): Response {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('text/html')) return response

  const path = url.pathname
  // Only the SPA's index.html carries the OG meta tags we want to swap.
  // API endpoints can still return HTML (error pages), and rewriting their
  // bodies wastes work and risks corrupting structured responses.
  if (path.startsWith('/api/') || path.startsWith('/og/')) return response

  const isEn = path === '/en' || path.startsWith('/en/')
  const shareMatch = /^\/(?:en\/)?share\/([A-Za-z0-9_-]{6,})\/?$/.exec(path)
  // Home matches "/" and "/en" exactly — not /intake, /projects, etc.
  const isHome = path === '/' || path === '/en'

  // Default OG image (FR or EN flavor). The static PNGs are the fallback
  // for any page that doesn't have a dedicated dynamic card.
  let ogImage = isEn ? '/og-image-en.png' : '/og-image.png'
  const ogLocale = isEn ? 'en_CA' : 'fr_CA'

  // Per-language OG/Twitter text. index.html ships the FR strings as the
  // baked-in defaults (crawlers that miss the rewrite still get coherent
  // FR copy); for /en/* we swap to the EN equivalents so the social card
  // text matches the page language. Without this, an EN page would unfurl
  // with an English image but a French title/description — the exact
  // mismatch the FR-first contract is supposed to prevent.
  const ogText = isEn
    ? {
        title: 'Marc, Québécois dev · async, everyday problems',
        description:
          'Evenings and weekends, I help people fix everyday problems with small software. Async, testable demos, no calls.',
        twTitle: 'Marc, Québécois dev · async',
        twDescription:
          'Evenings and weekends, I help people fix everyday problems with small software.',
        imageAlt: 'marc.portal · Québécois dev. Day job. I help at night.',
      }
    : {
        title: 'Marc, dev québécois · async, problèmes du quotidien',
        description:
          "Soir et fin de semaine, j'aide les gens à régler des problèmes du quotidien avec des petits logiciels. Async, démos testables, pas de calls.",
        twTitle: 'Marc, dev québécois · async',
        twDescription:
          "Soir et fin de semaine, j'aide les gens à régler des problèmes du quotidien avec des petits logiciels.",
        imageAlt: 'marc.portal · Dev québécois. Job de jour. Le soir, j’aide.',
      }

  if (shareMatch && shareTitle) {
    const name = isEn ? shareTitle.en : shareTitle.fr
    const full = isEn ? `${name}: the project story` : `${name} : l'histoire du projet`
    ogText.title = full
    ogText.twTitle = full
    ogText.description = isEn
      ? 'How this project was built, step by step, with a live build you can open.'
      : 'Comment ce projet a été bâti, étape par étape, avec un vrai build à ouvrir.'
    ogText.twDescription = ogText.description
  }

  if (shareMatch) {
    const sessionId = shareMatch[1]
    // Point at the dynamic per-project OG endpoint. The function below
    // renders on demand. ?lang= lets the renderer localize its footer.
    ogImage = `/og/share/${sessionId}${isEn ? '?lang=en' : ''}`
  } else if (isHome) {
    // Dynamic home card — pulls live shipped count + active project from
    // D1 so the social unfurl always reflects the current state of the
    // practice (projects shipped, what's in progress). Falls back to the
    // static PNG inside the function on any error.
    ogImage = `/og/home${isEn ? '?lang=en' : ''}`
  }

  // Per-page hreflang. We map the current path to its FR/EN counterpart so
  // bots see a precise alternate (not just root). Bare paths are fine here
  // because they come out the wire as HTML, not through Vite's asset pipeline.
  const frPath = stripEnPrefix(path)
  const enPath = frPath === '/' ? '/en' : `/en${frPath}`
  const hreflangLinks =
    `<link rel="alternate" hreflang="fr-CA" href="${frPath}">` +
    `<link rel="alternate" hreflang="en-CA" href="${enPath}">` +
    `<link rel="alternate" hreflang="x-default" href="${frPath}">`

  // og:url — absolute URL of the current page. Some scrapers (Slack, etc.)
  // disambiguate cache entries by this field; without a per-route value every
  // share collides on the home URL.
  const ogUrl = `${url.origin}${path}`
  // og:image MUST be absolute — iMessage/Discord/Slack/Facebook silently drop
  // relative paths instead of resolving them against og:url.
  const ogImageAbs = `${url.origin}${ogImage}`

  const rewriter = new HTMLRewriter()
    .on('meta[property="og:image"]', {
      element(el) {
        el.setAttribute('content', ogImageAbs)
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute('content', ogImageAbs)
      },
    })
    .on('meta[property="og:image:alt"]', {
      element(el) {
        el.setAttribute('content', ogText.imageAlt)
      },
    })
    .on('meta[name="twitter:image:alt"]', {
      element(el) {
        el.setAttribute('content', ogText.imageAlt)
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', ogText.title)
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', ogText.description)
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', ogText.twTitle)
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', ogText.twDescription)
      },
    })
    .on('title', {
      element(el) {
        if (shareMatch && shareTitle) el.setInnerContent(ogText.title)
      },
    })
    .on('meta[property="og:locale"]', {
      element(el) {
        el.setAttribute('content', ogLocale)
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', ogUrl)
      },
    })
    .on('head', {
      element(el) {
        el.append(hreflangLinks, { html: true })
      },
    })

  return rewriter.transform(response)
}

function stripEnPrefix(path: string): string {
  if (path === '/en') return '/'
  if (path.startsWith('/en/')) return path.slice(3) || '/'
  return path
}
