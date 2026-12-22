import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ShareModal } from './ShareModal'

/**
 * The modal is aria-modal over the /share page, so Tab has to wrap inside it
 * instead of walking into the covered document. happy-dom doesn't move focus
 * on a synthetic Tab, so these only exercise the wrap edges, which is the
 * part the trap owns; the browser handles the steps in between.
 */
function focusables() {
  const dialog = screen.getByRole('dialog')
  return Array.from(
    dialog.querySelectorAll<HTMLElement>('a[href], button, input, [tabindex]:not([tabindex="-1"])'),
  )
}

describe('ShareModal focus trap', () => {
  it('Tab from the last focusable wraps to the first', () => {
    render(<ShareModal lang="en" sessionId="abc" open onClose={() => {}} />)
    const items = focusables()
    expect(items.length).toBeGreaterThan(1)
    const first = items[0]
    const last = items[items.length - 1]
    last.focus()
    fireEvent.keyDown(last, { key: 'Tab' })
    expect(document.activeElement).toBe(first)
  })

  it('Shift+Tab from the first focusable wraps to the last', () => {
    render(<ShareModal lang="fr" sessionId="abc" open onClose={() => {}} />)
    const items = focusables()
    const first = items[0]
    const last = items[items.length - 1]
    first.focus()
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(last)
  })

  it('leaves Tab alone in the middle of the cycle', () => {
    render(<ShareModal lang="en" sessionId="abc" open onClose={() => {}} />)
    const items = focusables()
    const first = items[0]
    first.focus()
    fireEvent.keyDown(first, { key: 'Tab' })
    expect(document.activeElement).toBe(first)
  })
})

describe('ShareModal dismissal', () => {
  it('closes on Escape', () => {
    const onClose = vi.fn()
    render(<ShareModal lang="fr" sessionId="abc" open onClose={onClose} />)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('gives focus back to the opener when it closes', () => {
    const modal = (open: boolean) => (
      <>
        <button type="button">opener</button>
        <ShareModal lang="en" sessionId="abc" open={open} onClose={() => {}} />
      </>
    )
    const { rerender } = render(modal(false))
    const opener = screen.getByRole('button', { name: 'opener' })
    opener.focus()
    rerender(modal(true))
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    rerender(modal(false))
    expect(document.activeElement).toBe(opener)
  })
})
