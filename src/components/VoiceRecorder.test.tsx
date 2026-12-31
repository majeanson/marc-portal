import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { VoiceRecorder } from './VoiceRecorder'
import { DICT } from '../i18n'

const t = DICT.fr.media.voice

/** A stream with one track whose stop() we can watch: that call is what turns
 *  the browser's mic indicator off. */
function mkStream() {
  const stopTrack = vi.fn()
  return { stopTrack, stream: { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream }
}

/** One entry per getUserMedia call, settled by hand: the bugs all live in the
 *  gap between the tap and the visitor's answer to the permission prompt. */
let requests: { grant: (s: MediaStream) => void; refuse: () => void }[]
let recorders: FakeRecorder[]
let failOn: 'construct' | 'start' | null

class FakeRecorder {
  static isTypeSupported = () => true
  state = 'inactive'
  ondataavailable: ((e: { data: Blob }) => void) | null = null
  onstop: (() => void) | null = null
  constructor() {
    if (failOn === 'construct') throw new Error('NotSupportedError')
    recorders.push(this)
  }
  start() {
    if (failOn === 'start') throw new Error('InvalidStateError')
    this.state = 'recording'
  }
  stop() {
    this.state = 'inactive'
    this.ondataavailable?.({ data: new Blob(['clip']) })
    this.onstop?.()
  }
}

function renderRecorder(props: { maxSeconds?: number; onRecorded?: (b: Blob) => void } = {}) {
  return render(
    <VoiceRecorder
      lang="fr"
      consent="consent"
      confirmLabel="confirm"
      onRecorded={props.onRecorded ?? vi.fn()}
      onCancel={vi.fn()}
      maxSeconds={props.maxSeconds}
    />,
  )
}

const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const grant = (i: number, s: MediaStream) => act(async () => requests[i].grant(s))
const refuse = (i: number) => act(async () => requests[i].refuse())

beforeEach(() => {
  requests = []
  recorders = []
  failOn = null
  vi.stubGlobal('MediaRecorder', FakeRecorder)
  // Defined on the instance rather than stubbing `navigator` whole: React and
  // testing-library read other fields from it.
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia: () =>
        new Promise<MediaStream>((resolve, reject) => {
          requests.push({ grant: resolve, refuse: () => reject(new Error('NotAllowedError')) })
        }),
    },
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(navigator, 'mediaDevices')
})

describe('<VoiceRecorder> microphone release', () => {
  it('stops the tracks when permission arrives after unmount', async () => {
    vi.useFakeTimers()
    const { stream, stopTrack } = mkStream()
    const { unmount } = renderRecorder()
    tap(t.record)
    unmount()
    await grant(0, stream)

    expect(stopTrack).toHaveBeenCalledTimes(1)
    expect(recorders).toHaveLength(0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('requests a single stream on a double tap', async () => {
    renderRecorder()
    tap(t.record)
    tap(t.record)
    expect(requests).toHaveLength(1)
  })

  it.each(['construct', 'start'] as const)(
    'frees the mic and shows the error when the recorder throws on %s',
    async (step) => {
      failOn = step
      const { stream, stopTrack } = mkStream()
      renderRecorder()
      tap(t.record)
      await grant(0, stream)

      expect(stopTrack).toHaveBeenCalledTimes(1)
      expect(screen.getByText(t.error)).toBeTruthy()

      // The guard must not outlive the failure, or « Réessayer » goes dead.
      failOn = null
      tap(t.retry)
      tap(t.record)
      await grant(1, mkStream().stream)
      expect(recorders.at(-1)?.state).toBe('recording')
    },
  )
})

describe('<VoiceRecorder> normal flow', () => {
  it('records after a refusal and a retry', async () => {
    renderRecorder()
    tap(t.record)
    await refuse(0)
    expect(screen.getByText(t.error)).toBeTruthy()

    tap(t.retry)
    tap(t.record)
    await grant(1, mkStream().stream)
    expect(screen.getByRole('button', { name: t.stop })).toBeTruthy()
  })

  // StrictMode, as in main.tsx: its extra effect cleanup must not leave the
  // recorder believing it is unmounted.
  it('records, previews, re-records and confirms under StrictMode', async () => {
    const onRecorded = vi.fn()
    const first = mkStream()
    const { container } = render(
      <StrictMode>
        <VoiceRecorder
          lang="fr"
          consent="consent"
          confirmLabel="confirm"
          onRecorded={onRecorded}
          onCancel={vi.fn()}
        />
      </StrictMode>,
    )
    tap(t.record)
    await grant(0, first.stream)
    expect(first.stopTrack).not.toHaveBeenCalled()
    tap(t.stop)
    expect(first.stopTrack).toHaveBeenCalledTimes(1)
    expect(container.querySelector('audio')).toBeTruthy()

    tap(t.rerecord)
    tap(t.record)
    await grant(1, mkStream().stream)
    tap(t.stop)
    tap('confirm')
    expect(onRecorded).toHaveBeenCalledTimes(1)
    expect(onRecorded.mock.calls[0][0].size).toBeGreaterThan(0)
  })

  it('stops by itself at the cap', async () => {
    vi.useFakeTimers()
    const { stream, stopTrack } = mkStream()
    const { container } = renderRecorder({ maxSeconds: 2 })
    tap(t.record)
    await grant(0, stream)
    await act(async () => vi.advanceTimersByTime(2000))
    expect(stopTrack).toHaveBeenCalled()
    expect(container.querySelector('audio')).toBeTruthy()
  })
})
