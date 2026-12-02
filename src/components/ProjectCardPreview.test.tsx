/**
 * The live iframe layer is opt-in: Lighthouse/e2e/analytics bots and
 * Save-Data visitors must never boot the showcased apps, and everyone else
 * only does on real interest (hover, focus, tap, or a 2s half-in-view dwell).
 */

import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProjectCardPreview } from './ProjectCardPreview'

type IOCallback = (entries: Array<{ isIntersecting: boolean }>) => void
let ioCallbacks: IOCallback[] = []

class FakeIO {
  constructor(cb: IOCallback) {
    ioCallbacks.push(cb)
  }
  observe() {}
  disconnect() {}
}

function setNav(over: Record<string, unknown>) {
  for (const [k, v] of Object.entries(over)) {
    Object.defineProperty(navigator, k, { value: v, configurable: true })
  }
}

function card() {
  return render(
    <li className="project-card">
      <ProjectCardPreview buildHref="about:blank" title="App" sessionId="s1" lang="en" />
    </li>,
  )
}

const frame = (c: HTMLElement) => c.querySelector('iframe')

beforeEach(() => {
  vi.useFakeTimers()
  ioCallbacks = []
  vi.stubGlobal('IntersectionObserver', FakeIO)
  setNav({
    webdriver: false,
    userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power) Chrome/120 Mobile Safari/537.36',
    connection: undefined,
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('ProjectCardPreview opt-in live layer', () => {
  it('shows only the OG picture until there is interest', () => {
    const { container } = card()
    expect(container.querySelector('.project-card__preview-og')).not.toBeNull()
    expect(frame(container)).toBeNull()
  })

  it('mounts on pointerenter and on focus, and stays mounted', () => {
    const a = card()
    fireEvent.pointerEnter(a.container.querySelector('.project-card')!)
    expect(frame(a.container)).not.toBeNull()
    fireEvent.pointerLeave(a.container.querySelector('.project-card')!)
    expect(frame(a.container)).not.toBeNull()
    a.unmount()

    const b = card()
    fireEvent.focusIn(b.container.querySelector('.project-card')!)
    expect(frame(b.container)).not.toBeNull()
  })

  it('mounts on a tap (pointerup)', () => {
    const { container } = card()
    fireEvent.pointerUp(container.querySelector('.project-card')!)
    expect(frame(container)).not.toBeNull()
  })

  it('mounts after ~2s half in view, once idle', () => {
    const { container } = card()
    act(() => ioCallbacks[0]([{ isIntersecting: true }]))
    act(() => {
      vi.advanceTimersByTime(1900)
    })
    expect(frame(container)).toBeNull()
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(frame(container)).not.toBeNull()
  })

  it('does not mount if the card leaves view before the dwell ends', () => {
    const { container } = card()
    act(() => ioCallbacks[0]([{ isIntersecting: true }]))
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    act(() => ioCallbacks[0]([{ isIntersecting: false }]))
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(frame(container)).toBeNull()
  })

  it.each([
    ['navigator.webdriver', { webdriver: true }],
    ['HeadlessChrome', { userAgent: 'Mozilla/5.0 HeadlessChrome/120' }],
    ['Chrome-Lighthouse', { userAgent: 'Mozilla/5.0 Chrome-Lighthouse' }],
    ['Lighthouse', { userAgent: 'Mozilla/5.0 Lighthouse' }],
    ['Speed Insights', { userAgent: 'Mozilla/5.0 Speed Insights' }],
  ])('never mounts for automated browsers (%s)', (_name, nav) => {
    setNav(nav)
    const { container } = card()
    const el = container.querySelector('.project-card')!
    fireEvent.pointerEnter(el)
    fireEvent.focusIn(el)
    fireEvent.pointerUp(el)
    expect(ioCallbacks).toHaveLength(0)
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(frame(container)).toBeNull()
  })

  it('under Save-Data ignores hover, focus and dwell, but a tap mounts', () => {
    setNav({ connection: { saveData: true } })
    const { container } = card()
    const el = container.querySelector('.project-card')!
    fireEvent.pointerEnter(el)
    fireEvent.focusIn(el)
    expect(ioCallbacks).toHaveLength(0)
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(frame(container)).toBeNull()
    fireEvent.pointerUp(el)
    expect(frame(container)).not.toBeNull()
  })

  it('treats prefers-reduced-data like Save-Data', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduced-data') }))
    const { container } = card()
    fireEvent.pointerEnter(container.querySelector('.project-card')!)
    expect(frame(container)).toBeNull()
    fireEvent.pointerUp(container.querySelector('.project-card')!)
    expect(frame(container)).not.toBeNull()
  })
})
