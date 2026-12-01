import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HOME_FOLIOS, faqFolio } from '../lib/folios'
import { listPublicVouches, type PublicVouch } from '../lib/vouchesApi'
import { Testimonials } from './Testimonials'
import { FAQ } from './FAQ'

vi.mock('../lib/vouchesApi', () => ({ listPublicVouches: vi.fn() }))

const VOUCH: PublicVouch = {
  id: 'v1',
  author_name: 'Julie',
  author_relationship: 'client',
  body: 'Correct.',
  link_url: null,
  session_id: null,
  created_at: 0,
}

/** Same wiring as <Home />: Testimonials reports, FAQ reads faqFolio(). */
function HomeTail() {
  const [shown, setShown] = useState(false)
  return (
    <MemoryRouter>
      <Testimonials lang="fr" onShownChange={setShown} />
      <FAQ lang="fr" folio={faqFolio(shown)} />
    </MemoryRouter>
  )
}

const faqFolioText = (c: HTMLElement) => c.querySelector('#faq .section__folio')?.textContent

afterEach(() => {
  cleanup()
  vi.mocked(listPublicVouches).mockReset()
})

describe('faqFolio', () => {
  it('follows Testimonials when it is shown', () => {
    expect(faqFolio(true)).toBe(HOME_FOLIOS.faq)
  })

  it('takes the Testimonials slot when it is hidden', () => {
    expect(faqFolio(false)).toBe(HOME_FOLIOS.testimonials)
  })
})

describe('FAQ folio on the home tail', () => {
  it('reads one past Testimonials when vouches exist', async () => {
    vi.mocked(listPublicVouches).mockResolvedValue({ vouches: [VOUCH] })
    const { container } = render(<HomeTail />)
    await waitFor(() => expect(container.querySelector('#testimonials')).not.toBeNull())
    expect(container.querySelector('#testimonials .section__folio')?.textContent).toBe(
      HOME_FOLIOS.testimonials,
    )
    // The report reaches Home one effect after Testimonials paints.
    await waitFor(() => expect(faqFolioText(container)).toBe(HOME_FOLIOS.faq))
  })

  it('takes the Testimonials numeral when there are no vouches', async () => {
    vi.mocked(listPublicVouches).mockResolvedValue({ vouches: [] })
    const { container } = render(<HomeTail />)
    await waitFor(() => expect(listPublicVouches).toHaveBeenCalled())
    await Promise.resolve()
    expect(container.querySelector('#testimonials')).toBeNull()
    expect(faqFolioText(container)).toBe(HOME_FOLIOS.testimonials)
  })

  it('takes the Testimonials numeral when the fetch fails', async () => {
    vi.mocked(listPublicVouches).mockRejectedValue(new Error('offline'))
    const { container } = render(<HomeTail />)
    await waitFor(() => expect(listPublicVouches).toHaveBeenCalled())
    await Promise.resolve()
    expect(container.querySelector('#testimonials')).toBeNull()
    expect(faqFolioText(container)).toBe(HOME_FOLIOS.testimonials)
  })

  it('reports shown=false on an empty list and on a failed fetch', async () => {
    const onShownChange = vi.fn()
    vi.mocked(listPublicVouches).mockResolvedValueOnce({ vouches: [] })
    render(<Testimonials lang="en" onShownChange={onShownChange} />)
    await waitFor(() => expect(onShownChange).toHaveBeenCalledWith(false))
    cleanup()

    const onShownAfterError = vi.fn()
    vi.mocked(listPublicVouches).mockRejectedValueOnce(new Error('offline'))
    render(<Testimonials lang="en" onShownChange={onShownAfterError} />)
    await waitFor(() => expect(onShownAfterError).toHaveBeenCalledWith(false))
    expect(onShownAfterError).not.toHaveBeenCalledWith(true)
  })

  it('shows the Testimonials numeral while the fetch is pending', () => {
    vi.mocked(listPublicVouches).mockReturnValue(new Promise(() => {}))
    const { container } = render(<HomeTail />)
    expect(faqFolioText(container)).toBe(HOME_FOLIOS.testimonials)
  })
})
