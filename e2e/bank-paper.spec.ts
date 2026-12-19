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
  const next=page.getByRole('button',{name:/^(Next|See my report)$/})
  for (const [i,turn] of turns.entries()) {
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow',String(i+1))
    await input.fill(turn.model)
    await input.press('Enter')
    if (await next.isVisible()) await next.click()
  }
  await expect(page.getByRole('button',{name:'Print report'})).toBeVisible()
  await page.reload()
  const profile=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).profiles[0],storageKey)
  expect(profile.seenScenarios).toEqual([...ids].reverse())
  const result=profile.sessions[0]
  expect(result).toMatchObject({level,mode:'exam',scenarioIds:ids})
  expect(result.observations).toHaveLength(turns.length)
  expect(result.evaluation.criteria.map((c:{name:string})=>c.name)).toEqual(rules[level].criteria)
  expect(errors).toEqual([])
})
