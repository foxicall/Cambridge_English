import { devices, expect, test, type Page } from '@playwright/test'

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 616 } })

declare global {
  interface Window {
    testMic: {
      grant?: () => void
      gain?: GainNode
      tracks: MediaStreamTrack[]
      blockedFrames: number
    }
  }
}

type MicFault = 'pending' | 'blocked' | 'source' | 'recorder-only' | 'retry'

// Substitute the physical input and failing browser APIs. Keep the app's real VAD and WAV encoder.
async function open(page: Page, place: 'exam' | 'park', fault?: MicFault) {
  await page.addInitScript(fault => {
    const mic: Window['testMic'] = window.testMic = { tracks: [], blockedFrames: 0 }
    if (fault === 'blocked') {
      Reflect.deleteProperty(window, 'MediaStreamTrackProcessor')
      window.AudioWorkletNode = class extends AudioWorkletNode {
        constructor(...args: ConstructorParameters<typeof AudioWorkletNode>) {
          super(...args)
          this.port.addEventListener('message', e => {
            mic.blockedFrames++
            e.stopImmediatePropagation()
          })
        }
      }
    }
    if (fault === 'source' || fault === 'recorder-only' || fault === 'retry') {
      // Android can grant a live track that Web Audio cannot attach to.
      const attach = AudioContext.prototype.createMediaStreamSource
      AudioContext.prototype.createMediaStreamSource = function (stream) {
        if (fault === 'retry' && mic.tracks.length > 1) return attach.call(this, stream)
        throw new DOMException('Audio source unavailable', 'InvalidStateError')
      }
      if (fault !== 'source') Reflect.deleteProperty(window, 'MediaStreamTrackProcessor')
      if (fault !== 'recorder-only') Reflect.deleteProperty(window, 'MediaRecorder')
    }
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext()
      const output = context.createMediaStreamDestination()
      const tone = context.createOscillator()
      mic.gain = context.createGain()
      mic.gain.gain.value = 0
      tone.connect(mic.gain).connect(output)
      tone.start()
      await context.resume()
      mic.tracks.push(output.stream.getAudioTracks()[0])
      if (fault === 'pending' && mic.tracks.length === 1)
        await new Promise<void>(resolve => { mic.grant = resolve })
      return output.stream
    }
  }, fault)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await page.goto(place === 'exam' ? '/exam/flyers?part=1' : '/')
  if (place === 'park') {
    await button('Start speaking').tap()
    await button('Record my answer').tap()
  }
  const cue = page.getByText(/Say “Hello, Ms Clara!”/)
  const meter = page.getByRole('meter', { name: 'Microphone volume' })
  const tracks = () => page.evaluate(() => window.testMic.tracks.map(t => t.readyState))
  const grant = () => page.evaluate(() => window.testMic.grant!())
  const speak = () => page.evaluate(() => {
    const gain = window.testMic.gain!
    const now = gain.context.currentTime
    // A sine wave's peak is √2 times its RMS. Return to complete silence for VAD.
    gain.gain.setValueAtTime(0.002 * Math.SQRT2, now)
    gain.gain.setValueAtTime(0, now + 1.2)
  })
  await button('Check microphone').tap()
  return { button, cue, meter, tracks, grant, speak }
}

test('late permission and quiet speech get a full check, then hands-free records a quiet answer', async ({ page }) => {
  const { button, cue, meter, tracks, grant, speak } = await open(page, 'exam', 'pending')
  await expect.poll(tracks).toEqual(['live'])
  await expect(page.getByRole('heading', { name: 'Starting your mic…' })).toBeInViewport()
  // Exceed the former two-second cutoff both before and after access is granted.
  await page.waitForTimeout(2300)
  await expect(cue).toBeHidden()
  await expect(meter).toBeHidden()
  await grant()
  await expect(cue).toBeInViewport()
  await expect(meter).toBeInViewport({ ratio: 1 })
  await page.waitForTimeout(2300)
  await expect(button('Cancel check')).toBeVisible()
  await speak()
  await expect(meter).toHaveAttribute('aria-valuenow', /^[1-9]/)
  await expect(button('Start practice')).toBeEnabled()
  await expect.poll(tracks).toEqual(['ended'])
  await button('Start practice').tap()
  await expect(button('Pause mic')).toBeVisible()
  await speak()
  await expect(button('I’m done')).toBeVisible()
  await expect(meter).toHaveAttribute('aria-valuenow', /^[1-9]/)
  const player = page.getByLabel('Listen to your recording')
  await expect(player).toHaveAttribute('src', /^blob:/)
  const audible = await player.evaluate(async node => {
    const bytes = await (await fetch((node as HTMLAudioElement).src)).arrayBuffer()
    return new Int16Array(bytes, 44).some(sample => Math.abs(sample) > 20)
  })
  expect(audible).toBe(true)
  await expect(button('Yes')).toBeVisible()
})

test('park detects silence, explains how to retry and waits for sound', async ({ page }) => {
  const { button, cue, meter, tracks, speak } = await open(page, 'park')
  await expect(cue).toBeInViewport()
  await expect(meter).toBeInViewport({ ratio: 1 })
  await expect(meter).toHaveAttribute('aria-valuenow', '0')
  const guidance = page.getByRole('alert').filter({ hasText: /No sound reached the microphone/i })
  await expect(guidance).toContainText(/Android Quick Settings.*Chrome/i, { timeout: 16000 })
  await expect(guidance).toBeInViewport({ ratio: 1 })
  await expect(button('Check microphone')).toBeInViewport({ ratio: 1 })
  await expect(button('Start listening')).toBeHidden()
  await expect.poll(tracks).toEqual(['ended'])
  await button('Check microphone').tap()
  await expect(cue).toBeVisible()
  await speak()
  await expect(button('Start listening')).toBeEnabled()
  await expect.poll(tracks).toEqual(['ended', 'ended'])
})

test('cancelling a pending request releases a microphone granted afterwards', async ({ page }) => {
  const { button, tracks, grant, cue } = await open(page, 'exam', 'pending')
  await expect.poll(tracks).toEqual(['live'])
  await button('Cancel check').tap()
  await grant()
  await expect.poll(tracks).toEqual(['ended'])
  await expect(cue).toBeHidden()
  await expect(button('Check microphone')).toBeEnabled()
})

test('a worklet that loads but never delivers its frames falls back to working capture', async ({ page }) => {
  const { button, cue, speak, tracks } = await open(page, 'exam', 'blocked')
  await expect.poll(() => page.evaluate(() => window.testMic.blockedFrames)).toBeGreaterThan(0)
  await expect(cue).toBeVisible()
  await speak()
  await expect(button('Start practice')).toBeEnabled()
  await expect.poll(tracks).toEqual(['ended'])
})

test('leaving the warm-up during a check releases the mic and allows another check', async ({ page }) => {
  const { button, tracks, cue } = await open(page, 'park')
  await expect(cue).toBeInViewport()
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await expect.poll(tracks).toEqual(['ended'])
  await expect(cue).toBeHidden()
  await expect(button('Check microphone')).toBeEnabled()
  await button('Check microphone').tap()
  await expect(cue).toBeInViewport()
  await button('Cancel check').tap()
  await expect.poll(tracks).toEqual(['ended', 'ended'])
})

for (const fault of ['source', 'recorder-only'] as const) {
  test(`park checks and records quiet speech when Web Audio cannot attach to a live track (${fault})`, async ({ page }) => {
    const uploads: string[] = []
    page.on('request', request => {
      if (request.method() === 'POST') uploads.push(request.url())
    })
    const { button, cue, meter, tracks, speak } = await open(page, 'park', fault)
    await expect(cue).toBeInViewport()
    await expect(meter).toBeInViewport({ ratio: 1 })
    await speak()
    await expect(meter).toHaveAttribute('aria-valuenow', /^[1-9]/)
    await expect(button('Start listening')).toBeEnabled()
    await expect.poll(tracks).toEqual(['ended'])

    await button('Start listening').tap()
    await expect(meter).toBeVisible()
    await speak()
    await expect(button('I’m done')).toBeVisible()
    const player = page.getByLabel('Listen to your answer')
    await expect(player).toHaveAttribute('src', /^blob:/)
    await expect.poll(tracks).toEqual(['ended', 'ended'])
    const take = await player.evaluate(async node => {
      const audio = node as HTMLAudioElement
      const blob = await (await fetch(audio.src)).blob()
      const pcm = new Int16Array(await blob.arrayBuffer(), 44)
      await audio.play()
      return { type: blob.type, audible: pcm.some(sample => Math.abs(sample) > 20) }
    })
    expect(take).toEqual({ type: 'audio/wav', audible: true })
    await expect.poll(() => player.evaluate(node => (node as HTMLAudioElement).currentTime)).toBeGreaterThan(0.5)
    expect(uploads).toEqual([])
  })
}

test('exam replaces an unusable microphone stream once and releases both tracks', async ({ page }) => {
  const { button, cue, tracks, speak } = await open(page, 'exam', 'retry')
  await expect(cue).toBeInViewport()
  await expect.poll(tracks).toEqual(['ended', 'live'])
  await speak()
  await expect(button('Start practice')).toBeEnabled()
  await expect.poll(tracks).toEqual(['ended', 'ended'])
})

test('the recorder fallback rejects silence and releases the mic on retry and cancel', async ({ page }) => {
  const { button, tracks, cue } = await open(page, 'exam', 'recorder-only')
  await expect(cue).toBeInViewport()
  await expect(page.getByRole('alert').filter({ hasText: 'No sound reached the microphone' })).toBeInViewport()
  await expect.poll(tracks).toEqual(['ended'])
  await expect(button('Start practice')).toBeHidden()
  await button('Check microphone').tap()
  await expect(cue).toBeInViewport()
  await button('Cancel check').tap()
  await expect.poll(tracks).toEqual(['ended', 'ended'])
  await expect(button('Check microphone')).toBeEnabled()
})

test('a stalled input after the first frames stops listening and releases the microphone', async ({ page }) => {
  const { button, tracks, cue } = await open(page, 'exam', 'source')
  await expect(cue).toBeInViewport()
  await page.evaluate(() => { window.testMic.tracks[0].enabled = false })
  await expect(page.getByRole('alert').filter({ hasText: 'microphone disconnected' })).toBeInViewport()
  await expect.poll(tracks).toEqual(['ended'])
  await expect(button('Check microphone')).toBeEnabled()
})
