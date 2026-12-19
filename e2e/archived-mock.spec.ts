import { expect, test } from '@playwright/test'
import { getExam, mockTurns } from '../src/lib/exam'
import { initialBackup, storageKey } from '../src/lib/progress'
import { localEvaluation } from '../src/lib/scoring/local'

test('a grown-up can restore a partial score to an old Flyers recording report without saving words', async ({ page }) => {
  const turns = mockTurns(getExam('flyers', 6))
  const saved = initialBackup('flyers')
  const evaluation = localEvaluation('flyers', [])
  delete evaluation.turns
  saved.profiles[0].sessions.push({
    id: 'aquarium', level: 'flyers', mode: 'exam', set: 6, seconds: 209, date: new Date().toISOString(),
    evaluation, observations: turns.map(({id, part}, index) => ({
      turnId: id, part, evidence: 'self', outcome: index === 0 ? 'Unobserved' : 'Independent',
    })),
  })
  await page.addInitScript(({key, value}) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, value)
  }, {key: storageKey, value: JSON.stringify(saved)})
  const uploads: string[] = []
  page.on('request', request => { if (request.method() === 'POST') uploads.push(request.url()) })
  await page.setViewportSize({width: 320, height: 740})
  await page.goto('/progress?report=aquarium')
  await expect(page.getByText('0 of 25 answers scored')).toBeVisible()
  await expect(page.getByRole('link', {name: 'Try this mock again'})).toHaveAttribute('href', '/exam/flyers?mode=exam&set=6')
  await page.getByText('Add my answers', {exact: true}).click()
  await page.locator('summary').filter({hasText: 'Part 3'}).click()
  const field = page.getByRole('textbox', {name: /Question 18 /})
  await expect(field).toHaveAccessibleName(new RegExp(turns[17].prompt.slice(0, -1)))
  await field.fill('My phone number is 1234567.')
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Check question 18')
  const text = 'Lily carries a scarlet flag to the pond for the new boat.'
  await field.fill(text)
  const save = page.getByRole('button', {name: 'Save partial estimate'})
  await expect(save).toBeDisabled()
  await page.getByRole('checkbox', {name: /I’m a grown-up/}).check()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await save.click()
  await expect(page.getByText('1 of 25 answers scored')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('status').filter({hasText: 'Partial estimate'})).toContainText(/[1-5] shields?/)
  await expect(page.getByText('Add my answers', {exact:true})).toHaveCount(0)
  const history = await page.evaluate(key => localStorage.getItem(key)!, storageKey)
  expect(history).not.toContain(text)
  expect(history).not.toContain('1234567')
  const sessions = JSON.parse(history).profiles[0].sessions
  expect(sessions).toHaveLength(1)
  expect(sessions[0].evaluation.turns[17].score).toBeGreaterThan(0)
  expect(sessions[0].evaluation.criteria.find((c: {name: string}) => c.name === 'Pronunciation').score).toBeNull()
  expect(uploads).toEqual([])
})
