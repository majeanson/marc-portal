import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../components/Header', () => ({ Header: () => null }))
vi.mock('../components/Footer', () => ({ Footer: () => null }))
vi.mock('../lib/vouchesApi', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  submitVouch: vi.fn().mockResolvedValue({ id: 'v1', status: 'pending' }),
}))

import { DICT } from '../i18n'
import { ApiError } from '../lib/api'
import { submitVouch } from '../lib/vouchesApi'
import { Vouch } from './Vouch'

type TestLang = 'fr' | 'en'
const LANGS = ['fr', 'en'] as const

const GOOD = {
  'v-name': 'Alex Tremblay',
  'v-email': 'a@b.co',
  'v-rel': 'client',
  'v-body': 'We shipped a booking tool together and it still runs.',
  'v-link': 'https://example.com',
}
// Visual order, which is also the order focus has to follow.
const BAD = { 'v-name': 'A', 'v-email': 'nope', 'v-rel': '', 'v-body': 'short', 'v-link': 'nope' }
type FieldId = keyof typeof GOOD
const FIELD_IDS = Object.keys(GOOD) as FieldId[]

function setup(lang: TestLang = 'en') {
  return render(
    <MemoryRouter>
      <Vouch lang={lang} />
    </MemoryRouter>,
  )
}

const field = (id: FieldId) => document.getElementById(id)!
const sendButton = (lang: TestLang = 'en') =>
  screen.getByRole('button', { name: DICT[lang].vouches.submit.submitButton })

function fill(values: Record<FieldId, string>) {
  for (const id of FIELD_IDS) fireEvent.change(field(id), { target: { value: values[id] } })
}

function fillAndSend(values: Record<FieldId, string>, lang: TestLang = 'en') {
  fill(values)
  fireEvent.click(sendButton(lang))
}

// A send that stays pending until the test fails it, so focus can be moved
// while the button is disabled.
function pendingSend() {
  let fail!: (err: Error) => void
  vi.mocked(submitVouch).mockReturnValueOnce(
    new Promise((_, reject) => {
      fail = reject
    }),
  )
  return (err: Error) => act(async () => fail(err))
}

describe('Vouch page', () => {
  beforeEach(() => vi.mocked(submitVouch).mockClear())

  it.each(LANGS)(
    'moves focus to the thank-you heading, then back to the form (%s)',
    async (lang) => {
      const ts = DICT[lang].vouches.submit
      setup(lang)
      // A plain visit must leave focus where the browser put it.
      expect(document.body).toHaveFocus()
      fillAndSend(GOOD, lang)
      const heading = await screen.findByRole('heading', { level: 1, name: ts.successHeading })
      await waitFor(() => expect(heading).toHaveFocus())
      // The focus move is the announcement; a live region would say it twice.
      expect(screen.queryByRole('status')).toBeNull()
      expect(screen.queryByRole('alert')).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: ts.submitAnother }))
      expect(field('v-name')).toHaveFocus()
      expect(field('v-name')).toHaveValue('')
    },
  )

  it.each(LANGS)('ties each error and hint to its field, and unties on edit (%s)', (lang) => {
    const { errors, fields } = DICT[lang].vouches.submit
    const expected: Record<FieldId, { error: string; hint?: string }> = {
      'v-name': { error: errors.invalidName },
      'v-email': { error: errors.invalidEmail, hint: fields.emailHint },
      'v-rel': { error: errors.invalidRelationship },
      // The body hint is a live counter once something is typed.
      'v-body': { error: errors.invalidBody, hint: '5 / 600' },
      'v-link': { error: errors.invalidLink, hint: fields.linkHint },
    }
    setup(lang)
    expect(field('v-body')).toHaveAccessibleDescription(fields.bodyHint)
    fill(BAD)
    const expectAtRest = (id: FieldId) => {
      expect(field(id)).not.toHaveAttribute('aria-invalid')
      if (expected[id].hint) expect(field(id)).toHaveAccessibleDescription(expected[id].hint)
      else expect(field(id)).not.toHaveAttribute('aria-describedby')
    }
    FIELD_IDS.forEach(expectAtRest)

    fireEvent.click(sendButton(lang))
    expect(submitVouch).not.toHaveBeenCalled()
    for (const id of FIELD_IDS) {
      const { error, hint } = expected[id]
      expect(field(id)).toHaveAttribute('aria-invalid', 'true')
      expect(field(id)).toHaveAccessibleDescription(hint ? `${error} ${hint}` : error)
    }

    // Values that differ from BAD so each change event fires; the body keeps
    // its length so the counter still reads the same.
    const edits = { ...GOOD, 'v-body': 'shirt' }
    for (const id of FIELD_IDS) {
      fireEvent.change(field(id), { target: { value: edits[id] } })
      expectAtRest(id)
    }
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it.each(FIELD_IDS)('focuses %s when it is the first invalid field', (first) => {
    setup()
    const values = { ...BAD }
    for (const id of FIELD_IDS.slice(0, FIELD_IDS.indexOf(first))) values[id] = GOOD[id]
    let invalidOnFocus: string | null = null
    field(first).addEventListener('focus', () => {
      invalidOnFocus = field(first).getAttribute('aria-invalid')
    })
    fillAndSend(values)
    expect(field(first)).toHaveFocus()
    // The error is already tied when focus lands, so it gets read.
    expect(invalidOnFocus).toBe('true')

    // Same errors on a repeat submit: focus still has to move.
    sendButton().focus()
    fireEvent.click(sendButton())
    expect(field(first)).toHaveFocus()
  })

  // Tags as functions/api/vouches.ts sends them.
  it.each([
    ['invalid name', 'v-name'],
    ['invalid email', 'v-email'],
    ['invalid relationship', 'v-rel'],
    ['invalid body length', 'v-body'],
    ['invalid link url', 'v-link'],
  ] as const)('focuses the field a server 400 points at (%s)', async (tag, id) => {
    const fail = pendingSend()
    setup()
    fillAndSend(GOOD)
    await fail(new ApiError(400, tag))
    expect(field(id)).toHaveFocus()
    expect(field(id)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(sendButton()).toBeEnabled()
  })

  it.each([
    ['fr', '429', new ApiError(429, 'too many'), 'rateLimit'],
    ['en', '429', new ApiError(429, 'too many'), 'rateLimit'],
    ['en', 'network error', new Error('offline'), 'generic'],
  ] as const)('gives the submit button its focus back (%s, %s)', async (lang, _label, err, key) => {
    const ts = DICT[lang].vouches.submit
    const fail = pendingSend()
    setup(lang)
    const send = sendButton(lang)
    send.focus()
    fillAndSend(GOOD, lang)
    expect(send).toBeDisabled()
    // Chrome drops focus to the body when the focused button gets disabled.
    // happy-dom keeps it there and ignores blur() on a disabled control, so
    // reach the same state by way of a field.
    field('v-name').focus()
    field('v-name').blur()
    expect(document.body).toHaveFocus()

    await fail(err)
    expect(send).toBeEnabled()
    expect(send).toHaveFocus()
    expect(screen.getByRole('alert')).toHaveTextContent(ts.errors[key])
    expect(field('v-body')).toHaveValue(GOOD['v-body'])
  })

  it('leaves focus alone after a 429 when the visitor already moved on', async () => {
    const fail = pendingSend()
    setup()
    fillAndSend(GOOD)
    field('v-body').focus()
    await fail(new ApiError(429, 'too many'))
    expect(sendButton()).toBeEnabled()
    expect(field('v-body')).toHaveFocus()
  })
})
