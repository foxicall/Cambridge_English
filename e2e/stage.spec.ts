import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { getExam } from '../src/lib/exam'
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
      tone.connect(dest)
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
  await button(page, 'Next').click()
  await expect(button(page, 'Help me start')).toHaveAttribute('aria-expanded', 'false')
  await typeAnswer(page, 'My kite is above the tree.')
  await button(page, 'See my report').click()
  await expect(button(page, 'Print report')).toBeVisible()
  await button(page, 'Try saying it').first().click()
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
  expect(JSON.parse(saved!).profiles[0].sessions[0].observations).toMatchObject([
    { outcome: 'With a hint' }, { outcome: 'Independent' },
  ])
})

test('a complete Key mock changes roles and keeps coaching hidden', async ({ page }) => {
  await open(page, 'key?mode=exam&set=2')
  await button(page, 'Type').click()
  await button(page, 'Start exam').click()
  const { turns } = getExam('key', 2)
  for (const [i, turn] of turns.entries()) {
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(i + 1))
    await expect(button(page, 'Help me start')).toHaveCount(0)
    if (turn.role === 'partner') await expect(page.getByRole('log')).toContainText('Simulated partner')
    await typeAnswer(page, turn.model)
  }
  await expect(button(page, 'Print report')).toBeVisible()
})

test('partner review works after microphone denial without any AI requests', async ({ page }) => {
  const calls: string[] = []
  page.on('request', r => { if (r.url().includes('/api/')) calls.push(r.url()) })
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Denied', 'NotAllowedError') }
  })
  await open(page, 'preliminary?part=2&set=1')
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
