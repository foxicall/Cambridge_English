import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { storageKey } from '../src/lib/progress'

function button(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true })
}

async function prepare(page: Page) {
  // Use a controllable audio source and recognition events. The app still
  // opens the worklet, measures volume, records and encodes the WAV itself.
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext()
      const output = context.createMediaStreamDestination()
      const tone = context.createOscillator()
      tone.connect(output)
      tone.start()
      await context.resume()
      const track = output.stream.getAudioTracks()[0]
      Object.defineProperty(document, 'micState', { configurable: true, get: () => track.readyState })
      return output.stream
    }
    class Recognition {
      lang = ''
      onresult?: (event: object) => void
      onend?: () => void
      start() {
        document.body.dataset.recognition = this.lang
        window.addEventListener('park:result', this.result)
      }
      result = (event: Event) => {
        const { transcript, isFinal } = (event as CustomEvent).detail
        this.onresult?.({ results: [Object.assign([{ transcript }], { isFinal })] })
      }
      stop() { this.onend?.() }
      abort() {
        delete document.body.dataset.recognition
        window.removeEventListener('park:result', this.result)
      }
    }
    Object.defineProperty(window, 'SpeechRecognition', { value: Recognition })
  })
  await page.goto('/')
  await button(page, 'Start speaking').click()
  await button(page, 'Record my answer').click()
}

async function speak(page: Page, transcript: string, isFinal = true) {
  await page.evaluate(detail => window.dispatchEvent(new CustomEvent('park:result', { detail })), { transcript, isFinal })
}

test('park microphone checks speech, shows the final answer and saves only evidence', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => { if (request.url().includes('/api/')) requests.push(request.url()) })
  await page.setViewportSize({ width: 320, height: 800 })
  await prepare(page)
  const consent = page.getByRole('checkbox', { name: /allow browser speech recognition/i })
  await expect(consent).not.toBeChecked()
  await consent.check()
  await button(page, 'Check microphone').click()
  const volume = page.getByRole('meter', { name: 'Microphone volume' })
  await expect.poll(async () => Number(await volume.getAttribute('aria-valuenow'))).toBeGreaterThan(0)
  await button(page, 'Start listening').click()
  await expect(page.locator('body')).toHaveAttribute('data-recognition', 'en-GB')
  await expect(page.getByText('Browser speech recognition', { exact: true })).toBeVisible()
  await speak(page, 'Under…', false)
  await expect(page.getByText('Under…', { exact: true })).toBeVisible()
  const answer = 'Under… sorry, on the bench.'
  await speak(page, answer)
  await page.waitForTimeout(450)
  await button(page, 'I’m done').click()
  await expect(page.getByText('You said', { exact: true })).toBeVisible()
  await expect(page.getByText(answer, { exact: true })).toBeVisible()
  await expect(page.getByText('The dog is on the bench.', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Listen to your answer')).toHaveAttribute('src', /^blob:/)
  expect(await page.evaluate(() => Reflect.get(document, 'micState'))).toBe('ended')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const scan = await new AxeBuilder({ page }).include('.park').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(scan.violations).toEqual([])
  const card = page.getByTestId('instant-feedback')
  await expect(card).toContainText(/\d shields?/)
  await expect(card).toContainText('Detailed advice')
  await card.getByRole('button',{name:'Hear example',exact:true}).click()
  await button(page, 'Next picture').click()
  await button(page, 'Record my answer').click()
  await expect(consent).toBeChecked()
  await button(page, 'Start listening').click()
  await expect(page.locator('body')).toHaveAttribute('data-recognition', 'en-GB')
  await speak(page, 'The kite is above that tree!')
  await page.waitForTimeout(450)
  await button(page, 'I’m done').click()
  await button(page, 'Finish pictures').click()
  await expect(page.getByText('You told me where the kite was without a hint.')).toBeVisible()
  const saved = await page.evaluate(key => localStorage.getItem(key)!, storageKey)
  expect(saved).not.toContain(answer)
  expect(saved).not.toContain('above that tree')
  expect(saved).not.toContain('blob:')
  expect(JSON.parse(saved).profiles[0].sessions[0].observations).toMatchObject([
    { evidence: 'local', outcome: 'Independent', repair: true },
    { evidence: 'local', outcome: 'Independent' },
  ])
  const pronunciation = page.locator('[data-criterion="Pronunciation"]')
  await pronunciation.getByText(/Rate pronunciation/).click()
  const listener = pronunciation.getByRole('checkbox', {name:/I’m a grown-up/})
  await expect(listener).toBeDisabled()
  await pronunciation.getByRole('button', {name:/Play turn/}).click()
  await listener.check()
  const shields = pronunciation.getByLabel('Shields for pronunciation')
  await shields.selectOption('3')
  await pronunciation.getByLabel('Next skill').selectOption('ed')
  await button(page,'Save rating').click()
  await expect(pronunciation).toContainText('Listener rating saved · 3/5')
  await shields.selectOption('4')
  await button(page,'Update rating').click()
  await expect(pronunciation).toContainText('Listener rating saved · 4/5')
  await button(page,'Remove rating').click()
  await expect(pronunciation).toContainText('Unscored')
  await shields.selectOption('5')
  await pronunciation.getByLabel('Next skill').selectOption('ed')
  await button(page,'Save rating').click()
  await expect(page.getByText('Listener-rated pronunciation')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const clean = await page.evaluate(key => localStorage.getItem(key)!, storageKey)
  expect(clean).not.toContain(answer)
  expect(clean).not.toContain('recordingKey')
  const [report] = JSON.parse(clean).profiles[0].sessions
  expect(report.evaluation.listener).toEqual({score:5,skill:'ed'})
  await page.goto('/progress?report=' + report.id)
  await expect(page.getByText('Listener-rated pronunciation')).toBeVisible()
  await expect(pronunciation).toContainText('5/5')
  await expect(pronunciation.getByText(/Rate pronunciation/)).toHaveCount(0)
  await pronunciation.getByText(/Pronunciation lessons/).click()
  await expect(pronunciation.getByLabel('Practice focus')).toHaveValue('ed')
  expect(requests).toEqual([])
})

test('park microphone keeps local review available without recognition consent', async ({ page }) => {
  await prepare(page)
  await button(page, 'Check microphone').click()
  await button(page, 'Start listening').click()
  await expect(page.getByText('Record and review')).toBeVisible()
  await expect(page.locator('body')).not.toHaveAttribute('data-recognition', 'en-GB')
  await expect(button(page, 'I’m done')).toBeVisible()
  await page.waitForTimeout(450)
  await button(page, 'I’m done').click()
  await expect(page.getByLabel('Listen to your answer')).toHaveAttribute('src', /^blob:/)
  await button(page, 'Yes').click()
  await button(page, 'Next picture').click()
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), storageKey)
  expect(saved.profiles[0].park.observation.evidence).toBe('self')
})
