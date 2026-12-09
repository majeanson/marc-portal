/**
 * Guards the generated /meta manifest against route patterns leaking in as
 * links. /meta renders every liveUrl as an <a href>, and a "/share/:id" once
 * shipped that way: visitors clicked through to a literal ":id" share. This
 * reads the real manifest that build-lac-meta.mjs writes, not a fixture.
 */

import { describe, expect, it } from 'vitest'
import manifest from './lac-features.json'

describe('lac-features manifest liveUrl', () => {
  const urls = manifest.features
    .map((f) => ({ key: f.featureKey, url: f.liveUrl as string | null }))
    .filter((f): f is { key: string; url: string } => f.url !== null)

  it('has links to check', () => {
    expect(urls.length).toBeGreaterThan(0)
  })

  it('only carries concrete same-site paths', () => {
    for (const { key, url } of urls) {
      expect(url, key).toMatch(/^\/(?!\/)/)
      expect(url, key).not.toContain(':')
      expect(url, key).not.toContain('*')
    }
  })
})
