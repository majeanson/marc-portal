import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../components/Header', () => ({ Header: () => null }))
vi.mock('../components/Footer', () => ({ Footer: () => null }))
vi.mock('../lib/questionsApi', () => ({
  QUESTION_LIMITS: { bodyMin: 10, bodyMax: 1500, emailMax: 254 },
  submitQuestion: vi.fn().mockResolvedValue({ received: true }),
}))

import { submitQuestion } from '../lib/questionsApi'
import { Question } from './Question'

function setup(lang: 'fr' | 'en' = 'en') {
  return render(
    <MemoryRouter>
      <Question lang={lang} />
    </MemoryRouter>,
  )
}

const LABELS = {
  fr: { email: 'Ton courriel', body: 'Ta question', send: 'Envoyer', success: /^reçu/i },
  en: { email: 'Your email', body: 'Your question', send: 'Send', success: /^got it/i },
}
const GOOD_BODY = 'Is this the kind of thing you do?'

function fillAndSend(lang: 'fr' | 'en', email: string, body: string) {
  const l = LABELS[lang]
  const emailInput = screen.getByLabelText(l.email)
  const bodyInput = screen.getByLabelText(l.body)
  fireEvent.change(emailInput, { target: { value: email } })
  fireEvent.change(bodyInput, { target: { value: body } })
  fireEvent.click(screen.getByRole('button', { name: l.send }))
  return { emailInput, bodyInput }
}

describe('Question page', () => {
  beforeEach(() => vi.mocked(submitQuestion).mockClear())

  it('blocks a bad email and a short question before calling the server', () => {
    setup()
    fireEvent.change(screen.getByLabelText(/your email/i), { target: { value: 'nope' } })
    fireEvent.change(screen.getByLabelText(/your question/i), { target: { value: 'short' } })
    fireEvent.click(screen.getByRole('button', { name: /^send$/i }))
    expect(screen.getAllByRole('alert')).toHaveLength(2)
    expect(submitQuestion).not.toHaveBeenCalled()
  })

  it('sends a valid question and swaps to the thank-you state with a way into a request', async () => {
    setup()
    fireEvent.change(screen.getByLabelText(/your email/i), { target: { value: 'a@b.co' } })
    fireEvent.change(screen.getByLabelText(/your question/i), {
      target: { value: 'Is this the kind of thing you do?' },
    })
    fireEvent.click(screen.getByRole('button', { name: /^send$/i }))
    await waitFor(() => expect(screen.getByText(/got it/i)).toBeInTheDocument())
    expect(submitQuestion).toHaveBeenCalledWith({
      email: 'a@b.co',
      body: 'Is this the kind of thing you do?',
    })
    expect(screen.getByRole('link', { name: /start a request/i })).toHaveAttribute(
      'href',
      '/en/intake',
    )
  })

  it.each(['fr', 'en'] as const)('moves focus to the thank-you heading (%s)', async (lang) => {
    setup(lang)
    // A plain visit must leave focus where the browser put it.
    expect(document.body).toHaveFocus()
    fillAndSend(lang, 'a@b.co', GOOD_BODY)
    const heading = await screen.findByRole('heading', { level: 1, name: LABELS[lang].success })
    await waitFor(() => expect(heading).toHaveFocus())
    // The focus move is the announcement; a live region would say it twice.
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it.each(['fr', 'en'] as const)('ties each error to its field (%s)', (lang) => {
    setup(lang)
    const hint = document.getElementById('q-email-hint')!.textContent!
    expect(screen.getByLabelText(LABELS[lang].email)).toHaveAccessibleDescription(hint)
    expect(screen.getByLabelText(LABELS[lang].email)).not.toHaveAttribute('aria-invalid')
    expect(screen.getByLabelText(LABELS[lang].body)).not.toHaveAttribute('aria-invalid')

    const { emailInput, bodyInput } = fillAndSend(lang, 'nope', 'short')
    const [emailAlert, bodyAlert] = screen.getAllByRole('alert')
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
    expect(emailInput).toHaveAccessibleDescription(`${emailAlert.textContent} ${hint}`)
    expect(bodyInput).toHaveAttribute('aria-invalid', 'true')
    expect(bodyInput).toHaveAccessibleDescription(bodyAlert.textContent!)
  })

  it('focuses the email first when it is invalid, with its error already tied', () => {
    setup()
    const emailInput = screen.getByLabelText(LABELS.en.email)
    let invalidOnFocus: string | null = null
    emailInput.addEventListener('focus', () => {
      invalidOnFocus = emailInput.getAttribute('aria-invalid')
    })
    fillAndSend('en', 'nope', 'short')
    expect(emailInput).toHaveFocus()
    expect(invalidOnFocus).toBe('true')
  })

  it('focuses the question when only it is invalid, again on a repeat submit', () => {
    setup()
    const { emailInput, bodyInput } = fillAndSend('en', 'a@b.co', 'short')
    expect(bodyInput).toHaveFocus()
    expect(emailInput).not.toHaveAttribute('aria-invalid')

    const send = screen.getByRole('button', { name: LABELS.en.send })
    send.focus()
    fireEvent.click(send)
    expect(bodyInput).toHaveFocus()
  })

  it('clears each error, and its aria wiring, when that field changes', () => {
    setup()
    const { emailInput, bodyInput } = fillAndSend('en', 'nope', 'short')
    fireEvent.change(emailInput, { target: { value: 'nope@' } })
    expect(emailInput).not.toHaveAttribute('aria-invalid')
    expect(emailInput).toHaveAttribute('aria-describedby', 'q-email-hint')
    expect(bodyInput).toHaveAttribute('aria-invalid', 'true')
    fireEvent.change(bodyInput, { target: { value: 'shorter' } })
    expect(bodyInput).not.toHaveAttribute('aria-invalid')
    expect(bodyInput).not.toHaveAttribute('aria-describedby')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('keeps the typed text and shows the alert when the request fails', async () => {
    vi.mocked(submitQuestion).mockRejectedValueOnce(new Error('offline'))
    setup()
    const { emailInput, bodyInput } = fillAndSend('en', 'a@b.co', GOOD_BODY)
    expect(await screen.findByRole('alert')).toHaveTextContent(/didn’t go through/i)
    expect(emailInput).toHaveValue('a@b.co')
    expect(bodyInput).toHaveValue(GOOD_BODY)
    expect(emailInput).not.toHaveAttribute('aria-invalid')
    expect(bodyInput).not.toHaveAttribute('aria-invalid')
    expect(screen.getByRole('button', { name: LABELS.en.send })).toBeEnabled()
  })
})
