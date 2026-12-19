import {test, expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {drills, drillHref} from '../src/lib/drills'
import {storageKey} from '../src/lib/progress'
import {getExam} from '../src/lib/exam'
import {rules} from '../src/lib/rules'

test('a drill shows feedback on both attempts, keeps them in print and restores advice without private speech',async ({page})=>{
  await page.setViewportSize({width:360,height:800})
  const issues:string[]=[]
  page.on('pageerror',error=>issues.push(error.message))
  page.on('console',message=>{if(message.type()==='error')issues.push(message.text())})
  page.on('request',r=>{if(r.url().includes('/api/'))issues.push(r.url())})
  const drill=drills[0]
  const button=(name:string)=>page.getByRole('button',{name,exact:true})
  await page.goto(drillHref(drill))
  await button('Type').click()
  await button('Start practice').click()
  const card=page.getByTestId('instant-feedback')
  const input=page.getByRole('textbox',{name:'Type your answer'})
  const attempts=['I show my reading corner.','I would show our reading corner because I have a collection of riddles.']
  for (const [i,text] of attempts.entries()) {
    await input.fill(text)
    await input.press('Enter')
    await expect(card.getByRole('status')).toContainText(/[1-5] shields?/)
    await expect(card.locator('p[dir=auto]')).toHaveText(text)
    await expect(card).toContainText(drill.model)
    if(i===0) {
      const axe=await new AxeBuilder({page}).include('[data-testid=instant-feedback]')
        .withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
      expect(axe.violations.map(v=>v.id)).toEqual([])
      await button('Hear example').click()
      await card.getByRole('button',{name:'Stop',exact:true}).click()
      await button('Try saying it').click()
      await button('Start recording').click()
      await button('Stop recording').click()
      await expect(button('Play my turn')).toBeVisible()
      await button('Finish practising').click()
      await button('Try again').click()
      await expect(card).toHaveCount(0)
    }
  }
  await button('See my report').click()
  const turns=page.locator('[data-turn-review]')
  await expect(turns).toHaveCount(2)
  await expect(turns.first().locator('p[dir=auto]')).toHaveText(attempts[0])
  await expect(turns.last().locator('p[dir=auto]')).toBeHidden()
  const criteria=page.locator('[data-criterion]')
  await expect(criteria).toHaveCount(3)
  await expect(criteria.first().locator('blockquote')).toContainText(attempts[1])
  await page.emulateMedia({media:'print'})
  await expect(turns.last().locator('p[dir=auto]')).toBeVisible()
  await expect(turns.last().locator('p[dir=auto]')).toHaveText(attempts[1])
  for(const criterion of await criteria.all()) {
    await expect(criterion.getByText(drill.model,{exact:true})).toBeVisible()
  }
  await expect(button('Hear example')).toHaveCount(0)
  await page.emulateMedia({media:'screen'})
  const saved=await page.evaluate(key=>localStorage.getItem(key)!,storageKey)
  for(const text of attempts) expect(saved).not.toContain(text)
  expect(saved).not.toContain('riddles')
  const session=JSON.parse(saved).profiles[0].sessions[0]
  expect(session.evaluation.turns).toHaveLength(2)
  await page.goto('/progress')
  const trends=page.getByRole('region',{name:'Speaking trends'})
  await expect(trends.getByRole('list',{name:'Overall'})).toContainText(String(session.evaluation.score))
  await trends.getByLabel('Filter scores by mode').selectOption('exam')
  await expect(trends).toContainText('No sessions in this mode')
  await page.goto('/progress?report='+session.id)
  await expect(turns).toHaveCount(2)
  await expect(turns.first()).toContainText(drill.model)
  await expect(turns.first()).toContainText('Detailed advice')
  await expect(turns.locator('p[dir=auto]')).toHaveCount(0)
  expect(issues).toEqual([])
})

test('the running Next server exposes both scoring routes for every exam level',async ({request})=>{
  const config=await (await request.get('/api/realtime/session')).json()
  test.skip(config.configured,'The live service requires approved test data and consent.')
  for (const level of Object.keys(rules) as (keyof typeof rules)[]) {
    const turn=getExam(level,1).turns[0]
    const answer={turnId:turn.id,prompt:turn.prompt,part:1,text:turn.model,words:turn.words,
      seconds:0,input:'text',helped:false}
    const data={level,mode:'practice'}
    const result=await request.post('/api/evaluate-turn',{data:{...data,answer}})
    expect(result.status()).toBe(200)
    const feedback=await result.json()
    expect(feedback.said).toBe(turn.model)
    expect(feedback.score).toBeGreaterThanOrEqual(rules[level].minScore)
    const session=await request.post('/api/evaluate',{data:{...data,answers:[answer]}})
    expect(session.status()).toBe(200)
    const report=await session.json()
    expect(report.turns[0]).toEqual(feedback)
    expect(report.criteria.map((c:{name:string})=>c.name)).toEqual(rules[level].criteria)
  }
})
