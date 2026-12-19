import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { getExam, mockTurns } from '../src/lib/exam'
import { rules } from '../src/lib/rules'
import { storageKey } from '../src/lib/progress'

function button(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true })
}

async function microphone(page: Page) {
  // Substitute only the physical input, keeping the actual worklet and WAV encoder.
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext()
      const tone = context.createOscillator()
      const dest = context.createMediaStreamDestination()
      const volume = context.createGain()
      tone.connect(volume).connect(dest)
      Object.defineProperty(document, 'micGain', { configurable: true, value: volume.gain })
      tone.start()
      await context.resume()
      const track = dest.stream.getAudioTracks()[0]
      Object.defineProperty(document, 'micState', { configurable: true, get: () => track.readyState })
      return dest.stream
    }
  })
}

async function open(page: Page, path: string) {
  await page.goto('/exam/' + path)
  await expect(button(page, 'Check microphone')).toBeVisible()
}

async function typeAnswer(page: Page, text: string) {
  const answer = page.getByRole('textbox', { name: 'Type your answer' })
  await answer.fill(text)
  await answer.press('Enter')
}

async function checkFeedback(page: Page, transcript: string, score: RegExp) {
  const feedback = page.getByTestId('instant-feedback')
  await expect(feedback.getByRole('status')).toContainText(score)
  await expect(feedback.getByText('You said', { exact: true })).toBeVisible()
  await expect(feedback.locator('p[dir="auto"]')).toHaveText(transcript)
  await expect(feedback.getByText('What you did well', { exact: true })).toBeVisible()
  await expect(feedback.getByText('Detailed advice', { exact: true })).toBeVisible()
  await expect(feedback.getByText('Better example', { exact: true })).toBeVisible()
  await expect(feedback.getByRole('button', { name: 'Hear example' })).toBeVisible()
  await expect(feedback.getByRole('button', { name: 'Try saying it' })).toBeVisible()
}

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}

test('practice with keys, a repetition, a hint and a fresh transfer item', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await microphone(page)
  await open(page, 'flyers?part=1&set=1')
  await noOverflow(page)
  await button(page, 'Type').click()
  await button(page, 'Start practice').click()
  await expect(page.getByRole('log')).toContainText('under the bench')
  await noOverflow(page)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeVisible()
  await button(page, 'Resume').click()
  await button(page, 'Say that again').focus()
  await page.keyboard.press('r')
  await page.keyboard.press('h')
  await expect(button(page, 'Help me start')).toHaveAttribute('aria-expanded', 'true')
  await typeAnswer(page, 'Under… sorry, on the bench.')
  await checkFeedback(page, 'Under… sorry, on the bench.', /[1-5] shields?\b/)
  await noOverflow(page)
  await button(page, 'Next').click()
  await expect(page.getByTestId('instant-feedback')).toHaveCount(0)
  await expect(button(page, 'Help me start')).toHaveAttribute('aria-expanded', 'false')
  await typeAnswer(page, 'My kite is above the tree.')
  await checkFeedback(page, 'My kite is above the tree.', /[1-5] shields?\b/)
  await button(page, 'See my report').click()
  await expect(button(page, 'Print report')).toBeVisible()
  const reviews = page.locator('[data-turn-review]')
  await expect(reviews).toHaveCount(2)
  await reviews.first().getByRole('button', { name: 'Try saying it', exact: true }).click()
  await button(page, 'Start recording').click()
  await expect(button(page, 'Stop recording')).toBeVisible()
  await page.waitForTimeout(800)
  await button(page, 'Stop recording').click()
  await button(page, 'Play my turn').click()
  await expect(button(page, 'Stop')).toBeVisible()
  await button(page, 'Finish practising').click()
  const saved = await page.evaluate(key => localStorage.getItem(key), storageKey)
  expect(saved).not.toContain('Under… sorry')
  expect(saved).not.toContain('My kite is above the tree')
  expect(saved).not.toContain('blob:')
  expect(JSON.parse(saved!).profiles[0].sessions[0].observations).toMatchObject([
    { outcome: 'With a hint' }, { outcome: 'Independent' },
  ])
})

test('a complete KET mock changes roles and keeps coaching hidden', async ({ page }) => {
  await open(page, 'ket?mode=exam&set=2')
  await button(page, 'Type').click()
  await button(page, 'Start exam').click()
  await typeAnswer(page, 'I’m sorry, would you mind repeating the question, please?')
  await expect(page.getByRole('textbox')).toHaveValue('')
  await expect(page.getByRole('log')).not.toContainText('repeating the question')
  const { turns } = getExam('key', 2)
  for (const [i, turn] of turns.entries()) {
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(i + 1))
    await expect(button(page, 'Help me start')).toHaveCount(0)
    await expect(page.getByTestId('instant-feedback')).toHaveCount(0)
    if (turn.role === 'partner') await expect(page.getByRole('log')).toContainText('Simulated partner')
    await typeAnswer(page, turn.model)
  }
  await expect(button(page, 'Print report')).toBeVisible()
})

test('a failed speech pack keeps the other 24 mock answers scored and the missing take editable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await microphone(page)
  await page.route('**/recognition/*.tar.gz', route => route.fulfill({status:503, body:''}))
  await open(page, 'flyers?mode=exam&set=6')
  await button(page, 'Hold to talk').click()
  await button(page, 'Check microphone').click()
  await button(page, 'Start exam and score on device').click()
  await button(page, 'Hold to talk').focus()
  await page.keyboard.down('Space')
  await button(page, 'Release to send').waitFor()
  await page.waitForTimeout(450)
  await page.keyboard.up('Space')
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
  await button(page, 'Type instead').click()
  const turns = mockTurns(getExam('flyers',6))
  for (const turn of turns.slice(1)) {
    await typeAnswer(page, turn.model)
    if (turn.visual?.kind === 'card' && turn.visual.asking) await button(page, 'Next').click()
  }
  await expect(page.getByText('24 of 25 answers scored')).toBeVisible()
  await expect(page.getByText(/speech pack couldn’t finish/)).toBeVisible()
  await expect(button(page, 'Score remaining recordings')).toBeVisible()
  await page.getByText('Check my answers', {exact:true}).click()
  await expect(button(page, 'Play answer 1')).toBeVisible()
  const field = page.getByLabel('What did you say?')
  await field.fill('A shark is swimming past.')
  await button(page, 'Score this answer').click()
  await expect(page.getByText('25 of 25 answers scored')).toBeVisible()
  const first = page.locator('[data-turn-review="1"]')
  await expect(first).toContainText('2 shields')
  await field.fill(turns[0].model)
  await button(page, 'Update score').click()
  await expect(first).toContainText('5 shields')
  await noOverflow(page)
  const saved = await page.evaluate(key => localStorage.getItem(key)!, storageKey)
  expect(saved).not.toContain(turns[0].model)
  const history = JSON.parse(saved).profiles[0].sessions
  expect(history).toHaveLength(1)
  expect(history[0].evaluation.turns[0].score).toBe(5)
})

test('partner review works after microphone denial without any AI requests', async ({ page }) => {
  const calls: string[] = []
  page.on('request', r => { if (r.url().includes('/api/')) calls.push(r.url()) })
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Denied', 'NotAllowedError') }
  })
  await open(page, 'pet?part=2&set=1')
  await button(page, 'Check microphone').click()
  await expect(page.getByRole('alert').filter({ hasText: /allow microphone/i })).toBeVisible()
  await button(page, 'Practise with someone').click()
  await page.getByLabel('Listen and retell', { exact: false }).check()
  await button(page, 'Start practice').click()
  await expect(page.getByRole('timer')).toBeVisible()
  for (let turn = 0; turn < 2; turn++) {
    await button(page, 'I’m done').click()
    await button(page, 'Yes').click()
  }
  await expect(button(page, 'Print report')).toBeVisible()
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), storageKey)
  expect(saved.profiles[0].sessions[0]).toMatchObject({
    variant: 'retell', observations: [{ evidence: 'human', outcome: 'With a hint' }, { evidence: 'human', outcome: 'With a hint' }],
  })
  expect(calls).toEqual([])
})

test('spacebar captures a real local audio take and pause releases the microphone', async ({ page }) => {
  await microphone(page)
  await open(page, 'flyers?part=1')
  await button(page, 'Hold to talk').click()
  await button(page, 'Check microphone').click()
  await button(page, 'Start practice').click({ timeout: 9000 })
  await button(page, 'Hold to talk').focus()
  await page.keyboard.down('Space')
  await expect(button(page, 'Release to send')).toBeVisible()
  await page.waitForTimeout(500)
  await page.keyboard.up('Space')
  const audio = page.getByLabel('Listen to your recording')
  await expect(audio).toHaveAttribute('src', /^blob:/)
  await expect.poll(() => audio.evaluate(node => (node as HTMLAudioElement).duration)).toBeGreaterThan(0.15)
  await button(page, 'Self-review without a score').click()
  await button(page, 'Yes').click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await page.evaluate(() => Reflect.get(document, 'micState'))).toBe('ended')
  await page.getByRole('link', { name: 'End session' }).click()
  await expect(page).toHaveURL(/\/practice/)
})

test('story stage at 200% text size retains all controls and passes automated accessibility checks', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await open(page, 'flyers?part=3&set=3')
  await button(page, 'Type').click()
  await button(page, 'Start practice').click()
  await expect(page.getByRole('textbox')).toBeVisible()
  await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
  await noOverflow(page)
  const axe = await new AxeBuilder({ page }).include('main.sp').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(axe.violations).toEqual([])
})

test('hands-free capture listens after playback and stops when the page is hidden', async ({ page }) => {
  await microphone(page)
  await open(page, 'flyers?part=1&set=1')
  await button(page, 'Check microphone').click()
  await button(page, 'Start practice').click()
  await expect(button(page, 'I’m done')).toBeVisible()
  await page.waitForTimeout(500)
  await button(page, 'I’m done').click()
  await expect(page.getByLabel('Listen to your recording')).toHaveAttribute('src', /^blob:/)
  await button(page, 'Try again').click()
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await page.evaluate(() => Reflect.get(document, 'micState'))).toBe('ended')
})

async function browserSpeech(page: Page) {
  await microphone(page)
  await page.addInitScript(() => {
    class Recognition {
      onresult?: (e: object) => void
      onerror?: (e: object) => void
      onend?: () => void
      start() {
        window.addEventListener('speakup:test-result', this.result)
        document.body.dataset.speech = 'listening'
      }
      stop() { this.onend?.() }
      abort() {
        window.removeEventListener('speakup:test-result', this.result)
        delete document.body.dataset.speech
      }
      result = (event: Event) => {
        const { transcript, isFinal } = (event as CustomEvent).detail
        if (!transcript) this.onerror?.({ error: 'network' })
        else this.onresult?.({ results: [Object.assign([{ transcript, confidence: 0.97 }], { isFinal })] })
      }
    }
    Object.defineProperty(window, 'SpeechRecognition', { value: Recognition })
  })
}

async function recognise(page: Page, transcript: string, isFinal: boolean) {
  await page.evaluate(detail => {
    window.dispatchEvent(new CustomEvent('speakup:test-result', { detail }))
  }, { transcript, isFinal })
}

test('browser opt-in, live meter, interim and final speech, then private recovery after recognition fails', async ({ page }) => {
  await browserSpeech(page)
  const calls: string[] = []
  page.on('request', r => { if (r.url().includes('/api/')) calls.push(r.url()) })
  await open(page, 'flyers?part=1&set=1')
  const consent = page.getByRole('checkbox', { name: /allow browser speech recognition/i })
  await expect(consent).not.toBeChecked()
  await consent.check()
  await button(page, 'Hold to talk').click()
  await button(page, 'Check microphone').click()
  const meter = page.getByRole('meter', { name: 'Microphone volume' })
  await expect.poll(async () => Number(await meter.getAttribute('aria-valuenow'))).toBeGreaterThan(0)
  await button(page, 'Start practice').click()
  await expect(page.getByText('Browser speech recognition', { exact: true })).toBeVisible()
  await expect(page.locator('body')).not.toHaveAttribute('data-speech', 'listening')
  await button(page, 'Hold to talk').focus()
  await page.keyboard.down('Space')
  await expect(page.locator('body')).toHaveAttribute('data-speech', 'listening')
  await expect(meter).toBeVisible()
  await recognise(page, 'Under…', false)
  await expect(page.getByText('Under…', { exact: true })).toBeVisible()
  const first = 'Under… sorry, on the bench.'
  await recognise(page, first, true)
  await page.waitForTimeout(400)
  await page.keyboard.up('Space')
  await checkFeedback(page, first, /[1-5] shields?\b/)
  await expect(page.getByTestId('instant-feedback').getByRole('button', { name: 'Hear my answer' })).toBeVisible()
  await expect(page.getByText('Under…', { exact: true })).toHaveCount(0)
  await button(page, 'Next').click()
  await button(page, 'Hold to talk').focus()
  await page.keyboard.down('Space')
  await recognise(page, 'Unconfirmed phrase', false)
  await recognise(page, '', false)
  await expect(page.getByText('Record and review', { exact: true })).toBeVisible()
  await page.waitForTimeout(400)
  await page.keyboard.up('Space')
  await expect(page.getByText(/couldn’t reach its speech service/)).toBeVisible()
  await expect(page.getByRole('textbox', {name:'Type what you said'})).toBeVisible()
  await button(page, 'Self-review without a score').click()
  await button(page, 'Not sure').click()
  await expect(button(page, 'Print report')).toBeVisible()
  const reviews = page.locator('[data-turn-review]')
  await expect(reviews).toHaveCount(2)
  await expect(reviews.first().getByText(first, { exact: true })).toBeVisible()
  await expect(reviews.first().getByRole('button', {name:'Hear my answer'})).toBeVisible()
  await expect(page.getByText('Unconfirmed phrase', { exact: false })).toHaveCount(0)
  const saved = await page.evaluate(key => localStorage.getItem(key), storageKey)
  expect(saved).not.toContain(first)
  const result = JSON.parse(saved!).profiles[0].sessions[0]
  expect(result.observations.at(-1).outcome).toBe('Unobserved')
  expect(result.evaluation.turns).toHaveLength(2)
  expect(result.evaluation.turns[0].score).toBeGreaterThanOrEqual(1)
  expect(result.evaluation.turns[1].score).toBeNull()
  expect(saved).not.toContain('blob:')
  expect(calls).toEqual([])
})

const story = [
  'The wind blows the hat into a tall tree.',
  'Sam is using a long stick to get the hat.',
  'Finally Mia says thank you to Sam.',
]

test('typing the words of a private take scores the answer and keeps its recording for playback', async ({page}) => {
  await page.setViewportSize({width: 360, height: 800})
  await microphone(page)
  await open(page, 'ket?drill=key-drill-1')
  await button(page, 'Hold to talk').click()
  await button(page, 'Check microphone').click()
  await button(page, 'Start practice').click()
  await button(page, 'Hold to talk').focus()
  await page.keyboard.down('Space')
  await page.waitForTimeout(450)
  await page.keyboard.up('Space')
  const text = 'I would take maths outside because we could measure our garden in pairs.'
  await page.route('**/recognition/*.tar.gz', route => route.fulfill({status: 503, body: ''}))
  await button(page, 'Transcribe on device').click()
  await expect(page.getByText(/couldn’t open the speech pack/)).toBeVisible()
  await expect(button(page, 'Score my answer')).toBeDisabled()
  await page.getByRole('textbox',{name:'Type what you said'}).fill(text)
  await button(page, 'Score my answer').click()
  await checkFeedback(page, text, /Band [0-5]/)
  await button(page, 'See my report').click()
  await expect(page.getByText('1 of 1 answer scored')).toBeVisible()
  await expect(button(page,'Hear my answer')).toBeVisible()
  await expect(page.getByText('Complete your score')).toHaveCount(0)
})

test('Quick practice scores every spoken picture after the story, with no coaching between panels', async ({page}) => {
  await page.setViewportSize({width: 360, height: 780})
  await browserSpeech(page)
  await open(page, 'flyers?part=3&set=1')
  await page.getByRole('checkbox', {name:/Score my spoken answers/}).check()
  await button(page, 'Hold to talk').click()
  await button(page, 'Check microphone').click()
  await button(page, 'Start practice').click()
  for (const text of story) {
    await expect(page.getByTestId('instant-feedback')).toHaveCount(0)
    await button(page, 'Hold to talk').focus()
    await page.keyboard.down('Space')
    await expect(page.locator('body')).toHaveAttribute('data-speech','listening')
    await recognise(page, text, true)
    await page.waitForTimeout(420)
    await page.keyboard.up('Space')
  }
  await checkFeedback(page, story[2], /[1-5] shields?/)
  await button(page, 'See my report').click()
  await expect(page.getByText('3 of 3 answers scored')).toBeVisible()
  await button(page, 'Expand all').click()
  await expect(page.locator('[data-turn-review] p[dir=auto]')).toHaveText(story)
  await expect(page.locator('[data-criterion="Vocabulary & Grammar"]')).toContainText('/5')
  await expect(page.locator('[data-criterion="Interaction"]')).toContainText('/5')
  await noOverflow(page)
})

test('a recording-only story can be completed from playback without losing a listener rating or duplicating progress', async ({page}) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (r.method() === 'POST') errors.push(r.url()) })
  await page.setViewportSize({width: 320, height: 740})
  await microphone(page)
  await open(page, 'flyers?part=3&set=1')
  await button(page, 'Hold to talk').click()
  await button(page, 'Check microphone').click()
  await button(page, 'Start practice').click()
  for (let i = 0; i < 3; i++) {
    await button(page, 'Hold to talk').focus()
    await page.keyboard.down('Space')
    await page.waitForTimeout(420)
    await page.keyboard.up('Space')
    await expect(page.getByRole('textbox',{name:'Type what you said'})).toBeVisible()
    await expect(button(page,'Add to my story')).toBeDisabled()
    await noOverflow(page)
    await button(page, 'Self-review without a score').click()
    await button(page, 'Yes').click()
  }
  await expect(page.getByText('0 of 3 answers scored')).toBeVisible()
  await expect(button(page, 'Transcribe on device')).toBeVisible()
  await button(page, 'Transcribe on device').click()
  await button(page, 'Cancel transcription').click()
  await expect(button(page, 'Transcribe on device')).toBeVisible()
  await expect(page.locator('[data-turn-review]')).toHaveCount(3)
  await noOverflow(page)
  await button(page, 'Ask a grown-up to rate pronunciation').click()
  const pronunciation = page.locator('[data-criterion="Pronunciation"]')
  await pronunciation.getByRole('button',{name:/Play turn/}).click()
  await pronunciation.getByRole('checkbox').check()
  await pronunciation.getByLabel('Shields for pronunciation').selectOption('4')
  await button(page, 'Save rating').click()
  await expect(pronunciation).toContainText('4/5')
  await expect(page.getByText('0 of 3 answers scored')).toBeVisible()
  const words = page.getByLabel('What did you say?')
  await words.fill('[inaudible]')
  await button(page, 'Score this answer').click()
  await expect(page.getByRole('main').getByRole('alert')).toContainText('clear answer')
  await expect(page.getByText('0 of 3 answers scored')).toBeVisible()
  for (const [index, text] of story.entries()) {
    await button(page, 'Play answer ' + (index + 1)).click()
    await words.fill(text)
    await button(page,'Score this answer').click()
    await expect(page.getByText((index + 1) + ' of 3 answers scored')).toBeVisible()
  }
  await expect(words).toHaveCount(0)
  await expect(pronunciation).toContainText('4/5')
  await expect(page.locator('[data-criterion="Interaction"]')).toContainText('/5')
  await button(page, 'Expand all').click()
  await expect(page.locator('[data-turn-review] p[dir=auto]')).toHaveText(story)
  await noOverflow(page)
  const saved = await page.evaluate(key => localStorage.getItem(key)!,storageKey)
  for (const text of story) expect(saved).not.toContain(text)
  expect(saved).not.toContain('recordingKey')
  const sessions = JSON.parse(saved).profiles[0].sessions
  expect(sessions).toHaveLength(1)
  expect(sessions[0].evaluation.score).toBeGreaterThan(0)
  await page.goto('/progress?report=' + sessions[0].id)
  await expect(page.getByText('3 of 3 answers scored')).toBeVisible()
  await expect(page.locator('[data-turn-review]')).toHaveCount(3)
  await expect(page.locator('[data-turn-review] p[dir=auto]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('FCE mock changes timer for each picture and collaborative task phase', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await open(page, 'fce?mode=exam')
  const sets = page.getByRole('combobox', { name: 'Choose a test set' })
  await expect(sets.getByRole('option')).toHaveCount(4)
  await sets.selectOption('4')
  await expect(sets).toHaveValue('4')
  await expect(page).toHaveURL(/\/exam\/fce\?mode=exam&set=4$/)
  await button(page, 'Type').click()
  await button(page, 'Start exam').click()
  const phases = new Set<string>()
  const { turns } = getExam('first', 4)
  for (const [i, turn] of turns.entries()) {
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(i + 1))
    if (turn.phase && !phases.has(turn.phase)) {
      phases.add(turn.phase)
      const timer = page.getByRole('timer')
      const label: Record<string, string> = { comparison: 'Compare', response: 'Respond', discussion: 'Discuss', decision: 'Decide' }
      await expect(timer).toContainText(label[turn.phase])
      const time = (await timer.innerText()).match(/(\d+):(\d+)/)
      const remaining = Number(time?.[1]) * 60 + Number(time?.[2])
      expect(remaining).toBeLessThanOrEqual(turn.phaseSeconds!)
      expect(remaining).toBeGreaterThan(turn.phaseSeconds! - 6)
      await noOverflow(page)
    }
    await typeAnswer(page, turn.model)
  }
  expect([...phases]).toEqual(['comparison', 'response', 'discussion', 'decision'])
  await expect(button(page, 'Print report')).toBeVisible()
})

test('FCE drill completes exactly one practice question and stores its reference', async ({ page }) => {
  const id = 'first-drill-1'
  await open(page, 'fce?drill=' + id)
  await expect(page.getByRole('combobox', { name: 'Choose a test set' })).toHaveCount(0)
  await button(page, 'Type').click()
  await button(page, 'Start practice').click()
  await expect(page.getByRole('heading', { name: 'Question drill' })).toBeVisible()
  const answer = 'Schools should reward progress because it can motivate pupils to keep trying.'
  await typeAnswer(page, answer)
  await checkFeedback(page, answer, /Band [0-5]\b/)
  await button(page, 'See my report').click()
  await expect(button(page, 'Print report')).toBeVisible()
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), storageKey)
  expect(saved.profiles[0].seenDrills).toContain(id)
  const session = saved.profiles[0].sessions[0]
  expect(session).toMatchObject({ level: 'first', mode: 'practice', variant: 'drill', drillId: id })
  expect(session.observations).toHaveLength(1)
  expect(session.observations[0].turnId).toBe(id)
  expect(session.evaluation.score).toBeGreaterThanOrEqual(0)
  expect(session.evaluation.score).toBeLessThanOrEqual(5)
  expect(session.evaluation.turns).toMatchObject([{turnId: id, score: expect.any(Number)}])
  expect(JSON.stringify(session)).not.toContain(answer)
})

for (const [level, expected] of [
  ['advanced', ['comparison', 'response', 'discussion', 'decision']],
  ['proficiency', ['reaction', 'discussion', 'longTurn', 'comment', 'response', 'followup']],
] as const) {
  const ruleset = rules[level]
  test(ruleset.code + ' keeps exam handovers separate from the partner and candidate clocks', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await open(page, ruleset.slug + '?mode=exam&set=1')
    await expect(page.getByText(ruleset.label, { exact: true })).toBeVisible()
    const plan = page.locator('details.sp-plan')
    await plan.locator('summary').click()
    await expect(plan).toContainText(ruleset.pair + ' per pair')
    await expect(plan).toContainText(ruleset.group)
    await expect(plan.getByRole('listitem')).toHaveCount(ruleset.partNames.length)
    await noOverflow(page)
    await button(page, 'Type').click()
    await button(page, 'Start exam').click()
    const log = page.getByRole('log')
    const phases = new Set<string>()
    const { turns } = getExam(level, 1)
    for (const [i, turn] of turns.entries()) {
      await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(i + 1))
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(ruleset.partNames[turn.part - 1])
      await expect(button(page, 'Help me start')).toHaveCount(0)
      if (turn.part !== turns[i - 1]?.part) {
        await expect(log).toContainText(ruleset.frames[turn.part - 1])
      }
      if (turn.partnerSpeech) {
        const partner = log.locator('p').filter({ hasText: turn.partnerSpeech.slice(0, 30) })
        await expect(partner).toContainText('Simulated partner')
        await expect(button(page, 'Hear partner again')).toBeVisible()
        await expect(log.locator('p').last()).toContainText(turn.prompt)
      }
      if (turn.phase && !phases.has(turn.phase)) {
        phases.add(turn.phase)
        const clock = (await page.getByRole('timer').innerText()).match(/(\d+):(\d+)/)
        const remaining = Number(clock?.[1]) * 60 + Number(clock?.[2])
        const limit = ruleset.phases[turn.phase]
        expect(remaining).toBeLessThanOrEqual(limit)
        expect(remaining).toBeGreaterThan(limit - 5)
        await noOverflow(page)
      }
      if (turn.phase === 'comparison') {
        await button(page, 'Picture 1').click()
        await button(page, 'Picture 3').press('Enter')
        await expect(page.getByText('Comparing pictures 1 and 3')).toBeVisible()
      }
      if (turn.phase === 'longTurn') await expect(button(page, 'Enlarge card')).toBeVisible()
      await typeAnswer(page, turn.model)
    }
    expect([...phases]).toEqual(expected)
    await expect(button(page, 'Print report')).toBeVisible()
  })
}

test('CPE thinking time is separate and the time limit preserves an unfinished answer', async ({ page }) => {
  // A caption-only run lets the clock move independently of audio playback.
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined })
    Object.defineProperty(window, 'speechSynthesis', { value: undefined })
  })
  await page.clock.install()
  await open(page, 'cpe?mode=exam&set=1')
  await button(page, 'Type').click()
  await button(page, 'Start exam').click()
  for (const turn of getExam('proficiency', 1).turns.filter(turn => turn.part < 3))
    await typeAnswer(page, turn.model)
  const timer = page.getByRole('timer')
  await expect(button(page, 'Start now')).toBeVisible()
  await page.clock.fastForward(5000)
  await expect(timer).toContainText('2:00')
  await button(page, 'Start now').click()
  const answer = page.getByRole('textbox')
  const draft = 'My view is that we cannot make a fair decision without considering the consequences.'
  await answer.fill(draft)
  await page.clock.fastForward(121000)
  await expect(timer).toContainText('Finish your turn')
  await expect(answer).toHaveValue(draft)
  await answer.press('Enter')
  await expect(timer).toContainText('Comment')
})

test('PET long turn can wait through a pause for an explicit end to the recording', async ({ page }) => {
  await microphone(page)
  await open(page, 'pet?part=2&set=1')
  await button(page, 'Check microphone').click()
  await button(page, 'Start practice').click()
  await page.getByRole('checkbox', { name: /Keep recording through pauses/ }).check()
  await expect(button(page, 'I’m done')).toBeVisible({ timeout: 20000 })
  await page.waitForTimeout(700)
  await page.evaluate(() => { Reflect.get(document, 'micGain').value = 0 })
  await page.waitForTimeout(2700)
  await expect(button(page, 'I’m done')).toBeVisible()
  await button(page, 'I’m done').click()
  await expect(page.getByLabel('Listen to your recording')).toHaveAttribute('src', /^blob:/)
})
