import { test, expect } from '@playwright/test'
import { bankRows, paperHref } from '../src/lib/qbank/catalog'
import { allScenarios } from '../src/lib/qbank/all'
import { storageKey } from '../src/lib/progress'
import { levels, rules } from '../src/lib/rules'

for (const level of levels) test('mixed mock, feedback and saved history for '+level, async ({page})=>{
  const errors:string[]=[]
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (msg.type()==='error') errors.push(msg.text()) })
  const anchor=bankRows.filter(row=>row.level===level).at(-1)!
  const href=paperHref(level,'exam',[],anchor)
  const ids=new URL(href,'https://example.org').searchParams.get('paper')!.split(',')
  expect(ids).toContain(anchor.id)
  const turns=ids.flatMap(id=>allScenarios.find(item=>item.id===id)!.mockTurns)
  await page.goto(href)
  await page.getByRole('button',{name:'Type',exact:true}).click()
  await page.getByRole('button',{name:'Start exam'}).click()
  const input=page.getByRole('textbox',{ name:'Type your answer' })
  for (const [i,turn] of turns.entries()) {
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow',String(i+1))
    await expect(page.getByTestId('instant-feedback')).toHaveCount(0)
    await input.fill(turn.model)
    await input.press('Enter')
    if (turn.visual?.kind==='card' && turn.visual.asking) {
      await expect(page.getByRole('log')).toContainText(turn.expected!)
      await page.getByRole('button',{name:'Next',exact:true}).click()
    }
  }
  await expect(page.getByRole('button',{name:'Print report'})).toBeVisible()
  const review=page.locator('[data-turn-review]')
  await expect(review).toHaveCount(turns.length)
  await expect(review.first().locator('p[dir="auto"]')).toHaveText(turns[0].model)
  await expect(page.locator('[data-criterion]')).toHaveCount(rules[level].criteria.length)
  await page.reload()
  const profile=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).profiles[0],storageKey)
  expect(profile.seenScenarios).toEqual([...ids].reverse())
  const result=profile.sessions[0]
  expect(result).toMatchObject({level,mode:'exam',scenarioIds:ids})
  expect(result.observations).toHaveLength(turns.length)
  expect(result.evaluation.criteria.map((c:{name:string})=>c.name)).toEqual(rules[level].criteria)
  expect(result.evaluation.turns.map((t:{turnId:string})=>t.turnId)).toEqual(turns.map(t=>t.id))
  expect(result.evaluation.score).toBeGreaterThanOrEqual(rules[level].minScore)
  expect(result.evaluation.score).toBeLessThanOrEqual(rules[level].maxScore)
  for (const turn of result.evaluation.turns) {
    expect(turn.score).toBeGreaterThanOrEqual(rules[level].minScore)
    expect(turn.score).toBeLessThanOrEqual(rules[level].maxScore)
    expect(turn.advice[0]).toMatch(/\S/)
    expect(turn).not.toHaveProperty('said')
    expect(turn).not.toHaveProperty('recordingKey')
  }
  expect(errors).toEqual([])
})
