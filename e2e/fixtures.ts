import { test as base, expect } from '@playwright/test'

/**
 * Shared `test` for the screenshot suite: every spec imports from here instead
 * of '@playwright/test'.
 *
 * Project cards embed live iframes of sibling apps (babillard.marcportal.com,
 * retraite.marcportal.com, *.workers.dev showcases). Without this, each e2e run
 * loaded those real sites: it inflated their traffic (~2,300 requests a day
 * each, ~13% aborted mid-load), slowed our tests and made them depend on two
 * other sites being up. A blank same-shape document keeps the iframe layer
 * rendering without any network call leaving the runner.
 *
 * Portal's own origin is left alone: bare marcportal.com / www and localhost
 * (the preview server) never match, so the app and its /api calls run as-is.
 */
const PORTAL_HOSTS = new Set(['marcportal.com', 'www.marcportal.com'])

function isSiblingApp(url: URL): boolean {
  if (url.protocol !== 'https:') return false
  const host = url.hostname
  if (host.endsWith('.workers.dev')) return true
  return host.endsWith('.marcportal.com') && !PORTAL_HOSTS.has(host)
}

export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.route(isSiblingApp, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><title>preview</title>',
        headers: { 'cache-control': 'no-store' },
      }),
    )
    await provide(context)
  },
})

export { expect }
