import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import type { PublicAdvancementRow } from '../lib/advancementsApi'
import { TimeTravelScrubber } from './TimeTravelScrubber'

/**
 * The address bar on /share/:id is what people copy. The newest build has to
 * stay out of it: `?step=3` copied from an untouched page would keep opening
 * build 3 after a fourth one ships.
 */

/** `count` buildable rows, newest first like listPublicAdvancements returns. */
function builds(count: number): PublicAdvancementRow[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `a${i + 1}`,
    session_id: 's1',
    date: 1_760_000_000 + i * 86_400,
    label: `Build ${i + 1}`,
    body: '',
    build_url: 'about:blank',
    commit_sha: null,
    iframe_path: null,
  })).reverse()
}

function renderScrubber(count = 3) {
  return render(<TimeTravelScrubber advancements={builds(count)} lang="en" />)
}

function address() {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`
}

const previous = () => screen.getByRole('button', { name: 'Previous' })
const next = () => screen.getByRole('button', { name: 'Next' })

beforeEach(() => {
  window.history.replaceState(null, '', '/share/s1')
})

describe('TimeTravelScrubber step link', () => {
  it('leaves the URL alone on load and shows the newest build', () => {
    const replaceState = vi.spyOn(window.history, 'replaceState')
    renderScrubber()
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument()
    expect(address()).toBe('/share/s1')
    expect(replaceState).not.toHaveBeenCalled()
    replaceState.mockRestore()
  })

  it('writes the 1-indexed step when going back to an earlier build', () => {
    renderScrubber()
    fireEvent.click(previous())
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
    expect(address()).toBe('/share/s1?step=2')
  })

  it('removes the step, and the "?", when going forward to the newest', () => {
    renderScrubber()
    fireEvent.click(previous())
    fireEvent.click(next())
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument()
    expect(address()).toBe('/share/s1')
  })

  it('opens the oldest build from ?step=1 and keeps the param', () => {
    window.history.replaceState(null, '', '/share/s1?step=1')
    renderScrubber()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
    expect(address()).toBe('/share/s1?step=1')
  })

  it('drops ?step=N after load when N is the newest build', () => {
    window.history.replaceState(null, '', '/share/s1?step=3')
    renderScrubber()
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument()
    expect(address()).toBe('/share/s1')
  })

  it('keeps unrelated query params and the hash', () => {
    window.history.replaceState(null, '', '/share/s1?ref=mail#builds')
    renderScrubber()
    expect(address()).toBe('/share/s1?ref=mail#builds')
    fireEvent.click(previous())
    expect(address()).toBe('/share/s1?ref=mail&step=2#builds')
    fireEvent.click(next())
    expect(address()).toBe('/share/s1?ref=mail#builds')
  })

  it("keeps React Router's history.state when the URL changes", () => {
    const state = { usr: null, key: 'abc123', idx: 4 }
    window.history.replaceState(state, '', '/share/s1')
    renderScrubber()
    fireEvent.click(previous())
    expect(address()).toBe('/share/s1?step=2')
    expect(window.history.state).toEqual(state)
  })

  it('opens the new newest build from a URL left by an untouched page', () => {
    const { unmount } = renderScrubber(3)
    unmount()
    renderScrubber(4)
    expect(screen.getByText('Step 4 of 4')).toBeInTheDocument()
    expect(address()).toBe('/share/s1')
  })
})
