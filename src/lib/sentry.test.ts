/**
 * Loi 25: checks what actually leaves the browser, with the real SDK. A major
 * SDK upgrade can change collection defaults without breaking any types
 * (v11 did), so reading our own init options back would prove nothing.
 */
import { afterAll, expect, it, vi } from 'vitest'
import * as Sentry from '@sentry/react'
import { captureException, initSentry, setSentryUser } from './sentry'

const sent: string[] = []
function fakeFetch(_url: unknown, init?: { body?: unknown }) {
  const body = init?.body
  if (body)
    sent.push(typeof body === 'string' ? body : new TextDecoder().decode(body as Uint8Array))
  return Promise.resolve(new Response('{}'))
}
// Looks native, or the SDK goes hunting for the real fetch in an iframe and
// happy-dom prints an error.
fakeFetch.toString = () => 'function fetch() { [native code] }'
vi.stubGlobal('fetch', fakeFetch)

afterAll(async () => {
  await Sentry.close()
  vi.unstubAllGlobals()
})

it('sends no IP inference, query strings or visitor email', async () => {
  Object.defineProperty(document, 'referrer', {
    configurable: true,
    value: 'https://marcportal.com/from?token=referrer-secret',
  })
  window.history.pushState({}, '', '/verify?token=page-secret')
  initSentry()
  setSentryUser({ email: 'visitor@example.com', isAdmin: false })
  window.history.pushState({}, '', '/me?token=nav-secret')

  captureException(new Error('boom'))
  await Sentry.flush(2000)

  const wire = sent.join('\n')
  expect(wire).toContain('boom')
  // The Referer is in the event, so its missing query string means something.
  expect(wire).toContain('marcportal.com/from')
  expect(wire).toContain('"infer_ip":"never"')
  expect(wire).not.toContain('{{auto}}')
  expect(wire).not.toContain('secret')
  expect(wire).not.toContain('visitor@example.com')
})
