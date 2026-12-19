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

// Substitute the physical input only. Keep the app's real capture, VAD and WAV encoder.
async function open(page: Page, place: 'exam' | 'park', fault?: 'pending' | 'blocked') {
  await page.addInitScript(fault => {
    const mic: Window['testMic'] = window.testMic = { tracks: [], blockedFrames: 0 }
    if (fault === 'blocked') {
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
