// Run with node tests/static-mock.mjs after build:static, or pass the Pages
// base URL. REPORT_DIR optionally saves the mobile summary and printable report.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, expect } from '@playwright/test'
import { tsImport } from 'tsx/esm/api'
import { preview } from 'vite'
import library from '../src/lib/voice/library.json' with { type: 'json' }

const { getExam, mockTurns } = await tsImport('../src/lib/exam.ts', import.meta.url)
const exam = getExam('flyers', 6)
const turns = mockTurns(exam)
assert.equal(exam.title, 'Underwater discoveries')
assert.equal(turns.length, 25)
const server = process.argv[2] ? undefined : await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  const url = new URL(process.argv[2] || 'http://127.0.0.1:' + server.httpServer.address().port + '/Cambridge_English/')
  url.hash = '/exam/flyers?mode=exam&set=6'
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  const page = await browser.newPage({ viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true })
  page.setDefaultTimeout(30000)
  const errors = []
  page.context().on('request', request => {
    if (!request.url().startsWith('http')) return
    const target = new URL(request.url())
    if (request.method() !== 'GET' || target.origin !== url.origin || target.pathname.includes('/api/'))
      errors.push('Unexpected request ' + request.method() + ' ' + target.pathname)
  })
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })

  // Only simulate the hardware. Replay a different synthetic British answer
  // into the microphone on each turn and leave the recorder and ASR intact.
  await page.addInitScript(clips => {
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
        const packs = new Map()
        window.playAnswer = async index => {
          const [pack, from, to] = clips[index]
          if (!packs.has(pack)) {
            const response = await fetch(new URL('speech/' + pack + '.bin', document.baseURI))
            packs.set(pack, await response.arrayBuffer())
          }
          const source = context.createBufferSource()
          source.buffer = await context.decodeAudioData(packs.get(pack).slice(from, to))
          source.connect(mic)
          await new Promise(resolve => {
            source.onended = () => resolve()
            source.start()
          })
        }
      }
      return mic.stream
    }
  }, turns.map(turn => library[turn.model]))

  const button = name => page.getByRole('button', { name, exact: true })
  const directory = process.env.REPORT_DIR
  await page.goto(url.href)
  await button('Hold to talk').tap()
  await button('Check microphone').tap()
  const start = button('Start exam and score on device')
  await start.waitFor()
  await expect(button('Record for self-review only')).toBeVisible()
  if (directory) {
    await mkdir(directory, { recursive: true })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: join(directory, 'start.png'), fullPage: true, animations: 'disabled' })
  }
  await start.tap()
  for (const [index, turn] of turns.entries()) {
    const progress = page.getByRole('progressbar', { name: 'Question' })
    await expect(progress).toHaveAttribute('aria-valuenow', String(index + 1), { timeout: 20000 })
    assert.equal(await page.getByTestId('instant-feedback').count(), 0)
    // Space takes the floor immediately, including during introductions.
    await button('Hold to talk').focus()
    await page.keyboard.down('Space')
    await button('Release to send').waitFor()
    await page.evaluate(i => window.playAnswer(i), index)
    await page.keyboard.up('Space')
    if (turn.visual?.kind === 'card' && turn.visual.asking) await button('Yes').tap()
    if (turn.part !== turns[index + 1]?.part) console.log('Recorded part', turn.part)
  }

  const award = page.getByRole('status').filter({ hasText: '25 of 25 answers scored' })
  await expect(award).toBeInViewport({ timeout: 180000 })
  await expect(award).toContainText(/[1-5] shields?/)
  await expect(page.getByRole('heading', { name: 'Speaking report' })).toBeVisible()
  await expect(page.getByText('On-Device Estimate', { exact: true })).toBeVisible()
  await expect(page.getByText(/Underwater discoveries/).first()).toBeVisible()
  await expect(page.locator('[data-criterion="Vocabulary & Grammar"]')).toContainText(/[1-5]\/5/)
  await expect(page.locator('[data-criterion="Interaction"]')).toContainText(/[1-5]\/5/)
  await expect(page.locator('[data-criterion="Pronunciation"]')).toContainText('Unscored')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const review = page.locator('[data-turn-review]')
  await expect(review).toHaveCount(turns.length)
  await expect(review.getByRole('button', { name: 'Hear my answer', includeHidden: true })).toHaveCount(turns.length)
  const transcripts = await review.locator('p[dir=auto]').allTextContents()
  assert.equal(transcripts.length, turns.length)
  assert.match(transcripts[0], /dolphin|swimming/i)
  assert.match(transcripts[13], /time|start/i)
  assert.match(transcripts[19], /duck|boat|pond/i)
  assert.match(transcripts[24], /swim|float|week/i)
  const saved = await page.evaluate(() => localStorage.getItem('speakup.v1'))
  assert.doesNotMatch(saved, /recordingKey|blob:|data:audio|"said":/)
  for (const transcript of transcripts) assert.ok(transcript.trim() && !saved.includes(transcript))
  const { sessions } = JSON.parse(saved).profiles[0]
  assert.equal(sessions.length, 1)
  const { id, mode, set, level, evaluation } = sessions[0]
  assert.deepEqual([mode, set, level], ['exam', 6, 'flyers'])
  assert.deepEqual(evaluation.turns.map(turn => turn.turnId), turns.map(turn => turn.id))
  assert.ok(evaluation.turns.every(turn => turn.score >= 1 && turn.score <= 5))
  assert.ok(evaluation.score >= 1 && evaluation.score <= 5)
  await expect(award).toContainText(evaluation.score + ' shield')
  if (directory) {
    await page.screenshot({ path: join(directory, 'summary.png'), animations: 'disabled' })
    await page.pdf({ path: join(directory, 'report.pdf'), format: 'A4', printBackground: true })
  }
  url.hash = '/progress?report=' + id
  await page.goto(url.href)
  await page.reload()
  await expect(award).toContainText(evaluation.score + ' shield')
  await expect(review).toHaveCount(turns.length)
  await expect(review.locator('p[dir=auto]')).toHaveCount(0)
  assert.deepEqual(errors, [])
  console.log('Flyers Underwater discoveries passed with 25 locally scored recordings, no uploads and a saved grade.', {
    shields: evaluation.score,
  })
} finally {
  await browser?.close()
  await server?.close()
}
