import { afterEach, describe, expect, it, vi } from 'vitest'
import { shortcutKey } from './shortcutKey'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('shortcutKey', () => {
  it.each(['MacIntel', 'iPhone', 'iPad', 'iPod'])('⌘ on %s', (platform) => {
    expect(shortcutKey({ platform })).toBe('⌘')
  })

  it.each(['Win32', 'Linux x86_64', 'Linux armv8l', ''])('Ctrl on « %s »', (platform) => {
    expect(shortcutKey({ platform })).toBe('Ctrl')
  })

  it('believes userAgentData over the deprecated field', () => {
    expect(shortcutKey({ platform: '', userAgentData: { platform: 'macOS' } })).toBe('⌘')
    expect(shortcutKey({ platform: 'MacIntel', userAgentData: { platform: 'Windows' } })).toBe(
      'Ctrl',
    )
  })

  it('falls back to platform when userAgentData is blank', () => {
    expect(shortcutKey({ platform: 'MacIntel', userAgentData: { platform: '' } })).toBe('⌘')
  })

  it('reads the browser by default, and survives having none', () => {
    vi.stubGlobal('navigator', { platform: 'MacIntel' })
    expect(shortcutKey()).toBe('⌘')
    vi.stubGlobal('navigator', undefined)
    expect(shortcutKey()).toBe('Ctrl')
  })
})
