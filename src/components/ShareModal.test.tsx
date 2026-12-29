import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DICT } from '../i18n'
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

/**
 * A refused copy used to do nothing at all: no message, no announcement. These
 * pin both outcomes, and that the two ways a copy can fail look the same.
 */
describe.each(['fr', 'en'] as const)('ShareModal copy (%s)', (lang) => {
  const t = DICT[lang].sessionAdvancements
  const url = `${window.location.origin}${lang === 'en' ? '/en' : ''}/share/abc`
  const modal = (open = true) => (
    <ShareModal lang={lang} sessionId="abc" open={open} onClose={() => {}} />
  )
  const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')

  function stubClipboard(value: unknown) {
    Object.defineProperty(navigator, 'clipboard', { value, configurable: true })
  }
  function clickCopy() {
    fireEvent.click(screen.getByRole('button', { name: t.shareCopy }))
  }
  async function expectFailure() {
    // getByText throws on a second match, so this also pins "said once".
    await vi.waitFor(() =>
      expect(screen.getByText(t.shareCopyFailed)).toBe(screen.getByRole('status')),
    )
    expect(screen.getByRole('status')).not.toHaveClass('sr-only')
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: t.shareHeading })
    expect(document.activeElement).toBe(input)
    expect(input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0)).toBe(url)
  }

  afterEach(() => {
    if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard)
    else Reflect.deleteProperty(navigator, 'clipboard')
  })

  it('announces a successful copy through the region that was already there', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    stubClipboard({ writeText })
    render(modal())
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    clickCopy()
    await vi.waitFor(() => expect(status).toHaveTextContent(t.shareCopied))
    expect(status).toHaveClass('sr-only')
    expect(screen.getByRole('button', { name: t.shareCopied })).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(url)
  })

  it('shows the message and selects the link when the copy is refused', async () => {
    stubClipboard({ writeText: () => Promise.reject(new Error('NotAllowedError')) })
    render(modal())
    clickCopy()
    await expectFailure()
  })

  it('does the same when the browser has no clipboard at all', async () => {
    stubClipboard(undefined)
    render(modal())
    clickCopy()
    await expectFailure()
  })

  it('clears the message on the next successful copy', async () => {
    stubClipboard(undefined)
    render(modal())
    clickCopy()
    await expectFailure()
    stubClipboard({ writeText: () => Promise.resolve() })
    clickCopy()
    await vi.waitFor(() => expect(screen.queryByText(t.shareCopyFailed)).toBeNull())
  })

  it('forgets the message once closed and reopened', async () => {
    stubClipboard(undefined)
    const { rerender } = render(modal())
    clickCopy()
    await expectFailure()
    rerender(modal(false))
    rerender(modal(true))
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})
