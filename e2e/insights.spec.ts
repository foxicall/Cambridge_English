import { bankRows, scenarioHref, paperHref } from '../src/lib/qbank/catalog'
import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFile } from 'node:fs/promises'
import { levels, rules } from '../src/lib/rules'
import references from '../src/components/insights/sources.json'
import { getExam, mockTurns } from '../src/lib/exam'
import { addSession, initialBackup } from '../src/lib/progress'
import { localEvaluation } from '../src/lib/scoring/local'

const turns = mockTurns(getExam('flyers', 1))
const answers = turns.map((t, i) => ({
  turnId: t.id, part: t.part, prompt: t.prompt, input: 'voice' as const,
  words: t.words, text: i === 0 ? 'On the bench.' : t.model, helped: false, seconds: 12,
}))
const backup = initialBackup('flyers')
backup.preferences.largeText = true
backup.preferences.highContrast = true
backup.profiles[0] = addSession(backup.profiles[0], {
  id: 'one', mode: 'exam', level: 'flyers', set: 1, seconds: 300,
  date: new Date().toISOString(), evaluation: localEvaluation('flyers', answers),
})

async function importJSON(page: Page, text: string) {
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import backup' }).click()
  page.once('dialog', dialog => dialog.accept())
  await (await chooser).setFiles({ name: 'practice.json', mimeType: 'application/json', buffer: Buffer.from(text) })
}

async function fits(page: Page) {
  const zoom = await page.addStyleTag({ content: 'html{font-size:200% !important}' })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await zoom.evaluate(el => el.parentNode?.removeChild(el))
  const result = await new AxeBuilder({ page }).include('main')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(result.violations).toEqual([])
}

test('restore, print, practise saved words and reset only with confirmation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/progress')
  await page.getByText('Back up or reset progress').click()
  await importJSON(page, JSON.stringify(backup))
  await expect(page.getByText('Backup restored.')).toBeVisible()
  await expect(page.getByText('5 min', { exact: true })).toBeVisible()
  await expect(page.getByText('1 day', { exact: true })).toBeVisible()
  await fits(page)

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export backup' }).click()
  const text = await readFile(await (await download).path(), 'utf8')
  expect(JSON.parse(text)).toEqual(backup)
  expect(text).not.toContain('On the bench.')
  await importJSON(page, '{}')
  await expect(page.getByText(/progress is unchanged/)).toBeVisible()

  await page.getByRole('link', { name: /Mock exam/ }).click()
  await expect(page.getByRole('heading', { name: 'Speaking skills' })).toBeVisible()
  await expect(page.getByText('Pronunciation', { exact: true })).toBeVisible()
  const reviews = page.locator('[data-turn-review]')
  await expect(reviews).toHaveCount(turns.length)
  await expect(reviews.first()).toContainText(turns[0].prompt)
  await expect(reviews.first().getByText(/^[1-5] shields?$/)).toBeVisible()
  await expect(reviews.first().getByText(turns[0].model, { exact: true })).toBeVisible()
  await expect(reviews.first().getByText('Detailed advice', { exact: true })).toBeVisible()
  await expect(reviews.getByText('You said', { exact: true })).toHaveCount(0)
  const lastModel = reviews.last().getByText(turns.at(-1)!.model, { exact: true })
  await expect(lastModel).toBeHidden()
  await fits(page)
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('heading', { name: 'Superpowers' })).toBeVisible()
  await expect(lastModel).toBeVisible()
  await expect(reviews.last().getByText('Detailed advice', { exact: true })).toBeVisible()
  await expect(page.getByText('Print report')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })

  await page.getByRole('link', { name: 'My speaking words' }).click()
  await expect(page.getByRole('heading', { name: backup.profiles[0].words[0], exact: true })).toBeVisible()
  const clip = page.waitForResponse(r => r.url().includes('/speech/') && r.ok())
  await page.getByRole('button', { name: 'Listen' }).click()
  await clip
  await expect(page.getByRole('button', { name: 'Listen' })).toBeVisible()
  await expect(page.getByText(/can’t play/)).toHaveCount(0)
  await page.getByRole('button', { name: 'Next word' }).click()
  await expect(page.getByRole('heading', { name: backup.profiles[0].words[1], exact: true })).toBeVisible()
  await fits(page)

  await page.goto('/progress')
  await page.getByText('Back up or reset progress').click()
  page.once('dialog', dialog => dialog.dismiss())
  await page.getByRole('button', { name: 'Reset this profile' }).click()
  await expect(page.getByRole('link', { name: /Mock exam/ })).toBeVisible()
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Reset this profile' }).click()
  await expect(page.getByRole('link', { name: /Mock exam/ })).toHaveCount(0)
  await page.goto('/vocabulary')
  await expect(page.getByText(/collect your first words/)).toBeVisible()
})

test('grown-up sources stay optional and link to two original activities each', async ({ page }) => {
  const external: string[] = []
  page.on('request', request => {
    if (/youtube\.com|cambridgeenglish\.org/.test(request.url())) external.push(request.url())
  })
  await page.goto('/progress')
  await page.getByText(/For grown-ups · Cambridge examples/).click()
  await expect(page.getByRole('link', { name: /Watch Michaela/ })).toHaveCount(0)
  await page.getByRole('button', { name: /Show sources/ }).click()
  await expect(page.getByRole('link', { name: /Watch Michaela/ })).toBeVisible()
  const sources = page.locator('details').filter({ hasText: 'For grown-ups · Cambridge examples' })
  await expect(sources.locator('a[href*="/exam/"]')).toHaveCount(references.length * 2)
  for (const level of levels) {
    const count = references.filter(reference => reference.level === level).length
    expect(count).toBeGreaterThan(0)
    await expect(sources.locator('a[href^="/exam/' + rules[level].slug + '?"]')).toHaveCount(count * 2)
  }
  expect(external).toEqual([])
})

test('all level cards, selectors and practice links follow the six speaking profiles', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 })
  await page.goto('/')
  const picker = page.getByRole('group', { name: 'Exam level' })
  await expect(picker.getByRole('button')).toHaveCount(6)
  await page.getByRole('button', { name: 'Mock exam' }).click()
  for (const level of levels) {
    const rule = rules[level]
    const button = picker.getByRole('button', { name: new RegExp(rule.label) })
    await expect(button).toContainText(rule.partNames.length + ' parts')
    await expect(button).toContainText(rule.pair)
    await button.click()
    await expect(page.getByRole('link', { name: 'Start speaking' })).toHaveAttribute('href', paperHref(level, 'exam'))
    await expect(page.getByRole('link', { name: 'Quick practice' })).toHaveAttribute('href', '/practice?level=' + rule.slug)
  }

  await page.getByRole('link', { name: 'Quick practice' }).click()
  const selector = page.getByRole('combobox', { name: 'Level', exact: true })
  await expect(selector).toHaveValue('proficiency')
  for (const level of levels) {
    const rule = rules[level]
    await selector.selectOption(level)
    await page.getByText('Exam timing and assessment').click()
    await expect(page.getByRole('heading', { name: rule.label })).toBeVisible()
    await expect(page.getByRole('listitem')).toHaveText(rule.criteria)
    await expect(page.locator('.part-list a')).toHaveCount(rule.partNames.length)
    await expect(page.locator('.part-list a').last()).toHaveAttribute('href',
      scenarioHref(bankRows.find(row=>row.level===level && row.part===rule.partNames.length)!))
    await page.getByRole('button', { name: 'Quick drills' }).click()
    await expect(page.getByRole('link', { name: 'Try this question' })).toHaveAttribute('href', new RegExp('^/exam/' + rule.slug + '[?]drill='))
    await page.getByRole('button', { name: 'Exam parts' }).click()
  }
})
