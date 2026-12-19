// Run after build:static, optionally passing the public Pages base URL.
// Set REPORT_DIR to capture the mobile report and its A4 print view.
// Feed a bundled synthetic British answer to the real recorder and local
// recogniser. No learner recording, browser speech service or API key.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'
import drills from '../src/data/exams/drills.json' with { type: 'json' }
import library from '../src/lib/voice/library.json' with { type: 'json' }

const drill = drills.find(item => item.id === 'flyers-drill-1')
const server = process.argv[2] ? undefined : await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  const url = new URL(process.argv[2] || 'http://127.0.0.1:' + server.httpServer.address().port + '/Cambridge_English/')
  url.hash = '/exam/flyers?drill=' + drill.id + '&topic=School'
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true })
  const errors = []
  page.context().on('request', request => {
    if (!request.url().startsWith('http')) return
    const target = new URL(request.url())
    if (request.method() !== 'GET' || target.origin !== url.origin || target.pathname.includes('/api/'))
      errors.push('Unexpected request ' + request.method() + ' ' + target.pathname)
  })
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.setDefaultTimeout(18000)
  const button = name => page.getByRole('button', { name, exact: true })
  await page.addInitScript(([pack, from, to]) => {
    for (const name of ['SpeechRecognition', 'webkitSpeechRecognition'])
      Object.defineProperty(window, name, { value: undefined })
    let check = true
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext()
      const mic = context.createMediaStreamDestination()
      await context.resume()
      if (check) {
        check = false
        const signal = context.createOscillator()
        signal.connect(mic)
        signal.start()
        signal.stop(context.currentTime + 2)
      } else {
        const response = await fetch(new URL('speech/' + pack + '.bin', document.baseURI))
        const clip = (await response.arrayBuffer()).slice(from, to)
        const source = context.createBufferSource()
        source.buffer = await context.decodeAudioData(clip)
        source.connect(mic)
        window.playAnswer = () => new Promise(resolve => {
          source.onended = () => resolve()
          source.start()
        })
      }
      return mic.stream
    }
  }, library[drill.model])

  await page.goto(url.href)
  await button('Hold to talk').tap()
  await button('Check microphone').tap()
  await button('Start practice').tap()
  await page.getByRole('meter', { name: 'Microphone volume' }).waitFor()
  await button('Hold to talk').focus()
  await page.keyboard.down('Space')
  await button('Release to send').waitFor()
  await page.evaluate(() => window.playAnswer())
  await page.keyboard.up('Space')

  const draft = page.getByRole('textbox', { name: 'Type what you said' })
  await expect(draft).toHaveValue('')
  await button('Transcribe on device').tap()
  await expect(draft).toHaveValue(/\b(reading|corner|projects)\b/i, { timeout: 120000 })
  const transcript = await draft.inputValue()
  assert.ok(transcript.split(/\s+/).length >= 6)
  await button('Score my answer').tap()
  const feedback = page.getByTestId('instant-feedback')
  await expect(feedback).toContainText('On-Device Estimate')
  await expect(feedback.getByRole('status')).toContainText(/[1-5] shields?/)
  await expect(feedback.locator('p[dir=auto]')).toHaveText(transcript)
  await button('See my report').tap()
  await expect(page.getByRole('heading', { name: 'Speaking report' })).toBeVisible()
  const award = page.getByRole('status').filter({ hasText: '1 of 1 answer scored' })
  await expect(award).toBeInViewport()
  await expect(award).toContainText(/[1-5] shields?/)
  await expect(page.getByText('On-Device Estimate', { exact: true })).toBeVisible()
  const turn = page.locator('[data-turn-review]')
  await expect(turn).toHaveCount(1)
  await expect(turn).toContainText(drill.prompt)
  await expect(turn).toContainText(/[1-5] shields?/)
  await expect(turn.locator('p[dir=auto]')).toHaveText(transcript)
  await expect(button('Hear my answer')).toBeVisible()
  await expect(page.locator('[data-criterion="Pronunciation"]')).toContainText('Unscored')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const saved = await page.evaluate(() => localStorage.getItem('speakup.v1'))
  assert.ok(!saved.includes(transcript))
  assert.doesNotMatch(saved, /recordingKey|blob:|data:audio/)
  const [session] = JSON.parse(saved).profiles[0].sessions
  assert.equal(session.drillId, drill.id)
  assert.ok(session.evaluation.score >= 1 && session.evaluation.score <= 5)
  if (process.env.REPORT_DIR) {
    const directory = process.env.REPORT_DIR
    await mkdir(directory, { recursive: true })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: join(directory, 'report.png'), fullPage: true, animations: 'disabled' })
    await page.pdf({ path: join(directory, 'report.pdf'), format: 'A4', printBackground: true })
  }
  assert.deepEqual(errors, [])
  console.log('Flyers School drill passed with a real local transcript, a scored report and no uploads.', {
    transcript, score: session.evaluation.score,
  })
} finally {
  await browser?.close()
  await server?.close()
}
