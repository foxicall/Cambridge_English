import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { photographs } from '../src/components/illustrations/assets'
import { getExam, mockTurns, setNumbers } from '../src/lib/exam'
import { levels, rules } from '../src/lib/rules'
import { storageKey } from '../src/lib/progress'

function errors(page:Page) {
  const messages:string[]=[]
  page.on('console', message => { if (message.type() === 'error') messages.push(message.text()) })
  page.on('pageerror', e => messages.push(e.message))
  page.on('response', r => { if (r.status() >= 400) messages.push(r.url()) })
  return messages
}
async function accessible(page:Page) {
  const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
  expect(result.violations.map(v => [v.id, v.nodes.map(n=>n.target)])).toEqual([])
}
async function images(page:Page) {
  await expect.poll(() => page.evaluate(()=> Array.from(document.images).every(i => i.complete && i.naturalWidth > 0))).toBe(true)
}
test('production routes, English UI, assets, contrast and keyboard settings', async ({page,request})=>{
  test.setTimeout(120000)
  const issues = errors(page)
  for(const path of ['/','/practice','/exam/flyers','/exam/ket','/exam/pet','/exam/fce','/exam/cae','/exam/cpe','/exam/first','/practice?bank=drills','/progress','/vocabulary']) {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading',{level:1}).first()).toBeVisible()
    await images(page)
    await accessible(page)
  }
  await page.goto('/')
  await page.getByRole('button',{name:'Accessibility and sound settings'}).press('Enter')
  for(const toggle of ['High contrast','Larger, spaced text','Reduce motion','Always show captions']){
    await page.getByRole('switch',{name:toggle}).press('Space')
    await expect(page.getByRole('switch',{name:toggle})).toBeChecked()
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('html')).toHaveAttribute('data-contrast','true')
  for(const width of [320,390,768,1024,1440]){
    await page.setViewportSize({width,height:850})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0)
  }
  await accessible(page)
  const status = await request.get('/api/realtime/session')
  expect(await status.json()).toEqual({configured:expect.any(Boolean)})
  const invalid = await request.post('/api/realtime/session',{data:{mode:'unknown'}})
  expect(invalid.status()).toBe(400)
  expect(Object.keys(await invalid.json())).toEqual(['error'])
  expect(issues).toEqual([])
})

test('rainy park, retry, resume and independent transfer with no API or stored transcript',async({page})=>{
  const issues=errors(page)
  page.on('request',r=>{if(r.url().includes('/api/')) issues.push(r.url())})
  await page.goto('/')
  await page.getByRole('button',{name:'Start speaking'}).click()
  await expect(page.getByText('In my picture, the dog is under the bench.')).toBeVisible()
  await expect(page.getByRole('button',{name:'Record my answer'})).toBeEnabled()
  await page.getByRole('button',{name:'Type',exact:true}).click()
  const answer=page.getByRole('textbox')
  const feedback=page.getByTestId('instant-feedback')
  await answer.fill('Brown')
  await answer.press('Enter')
  await expect(page.getByText('You found the dog. Where is it?')).toBeVisible()
  await expect(feedback.getByRole('status')).toContainText(/[1-5] shields?\b/)
  await expect(feedback.locator('p[dir="auto"]')).toHaveText('Brown')
  await answer.fill('Under … sorry, on the bench.')
  await answer.press('Enter')
  await expect(feedback.locator('p[dir="auto"]')).toHaveText('Under … sorry, on the bench.')
  await expect(feedback.getByRole('status')).toContainText(/[1-5] shields?\b/)
  await page.getByRole('button',{name:'Next picture'}).click()
  await page.reload()
  await page.getByRole('button',{name:'Start speaking'}).click()
  await expect(page.getByText('My kite is in the tree.')).toBeVisible()
  await page.getByRole('button',{name:'Type',exact:true}).click()
  await answer.fill('Above the tree!')
  await answer.press('Enter')
  await expect(feedback.locator('p[dir="auto"]')).toHaveText('Above the tree!')
  await expect(feedback.getByRole('status')).toContainText(/[1-5] shields?\b/)
  await page.getByRole('button',{name:'Finish pictures'}).click()
  await expect(page.getByText('You told me where the kite was without a hint.')).toBeVisible()
  await expect(page.locator('[data-turn-review]')).toHaveCount(2)
  const data = await page.evaluate(k=>localStorage.getItem(k)!, storageKey)
  expect(data).not.toContain('sorry')
  const result = JSON.parse(data).profiles[0].sessions[0]
  expect(result.observations.map((o:{outcome:string})=>o.outcome)).toEqual(['With a hint','Independent'])
  expect(result.evaluation.score).toBeGreaterThanOrEqual(1)
  expect(result.evaluation.turns).toHaveLength(2)
  for (const review of result.evaluation.turns) expect(review.score).toBeGreaterThanOrEqual(1)
  expect(issues).toEqual([])
})

for (const level of levels) {
  for (const set of setNumbers(level)) test('complete mock and visual checks '+level+' '+set,async({page})=>{
    const issues=errors(page)
    const slug = rules[level].slug
    await page.goto('/exam/'+slug+'?mode=exam&set='+set)
    await page.getByRole('button',{name:'Type',exact:true}).click()
    await page.getByRole('button',{name:'Start exam'}).click()
    const turns = mockTurns(getExam(level,set))
    for(const [index,turn] of turns.entries()){
      await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow',String(index+1))
      await expect(page.getByTestId('instant-feedback')).toHaveCount(0)
      if(turn.visual) {
        if (turn.visual.kind === 'photo' && photographs.includes(turn.visual.scene)) {
          await expect(page.locator('.sp-visual img').first()).toBeVisible()
          await images(page)
        }
        else if (turn.visual.kind === 'topic' || (turn.visual.kind === 'discussion' && turn.visual.question)) {
          await expect(page.locator('.sp-visual')).toContainText(turn.visual.question!)
          for (const option of turn.visual.kind === 'topic' ? turn.visual.points : turn.visual.items)
            await expect(page.locator('.sp-visual')).toContainText(option)
        } else if (turn.visual.kind === 'selection') {
          await expect(page.locator('.sp-visual svg[role=img]')).toHaveCount(turn.visual.scenes.length)
        } else await expect(page.locator('.sp-visual svg').first()).toBeVisible()
      }
      const input = page.getByRole('textbox',{name:'Type your answer'})
      await input.fill(turn.model)
      await input.press('Enter')
      if(turn.visual?.kind === 'card' && turn.visual.asking) {
        await expect(page.getByRole('log')).toContainText(turn.expected!)
        await page.getByRole('button',{name:'Next',exact:true}).click()
      }
    }
    await expect(page.getByRole('button',{name:'Print report'})).toBeVisible()
    await expect(page.locator('[data-turn-review]')).toHaveCount(turns.length)
    await page.reload()
    const first = await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profiles[0].sessions[0],storageKey)
    expect(first).toMatchObject({level,set,mode:'exam'})
    expect(first.evaluation.upgrades).toEqual([])
    expect(first.evaluation.criteria.map((c:{name:string}) => c.name)).toEqual(rules[level].criteria)
    expect(first.evaluation.turns.map((t:{turnId:string}) => t.turnId)).toEqual(turns.map(turn=>turn.id))
    for (const entry of [first.evaluation, ...first.evaluation.turns]) {
      expect(entry.score).toBeGreaterThanOrEqual(rules[level].minScore)
      expect(entry.score).toBeLessThanOrEqual(rules[level].maxScore)
    }
    expect(issues).toEqual([])
  })
}

test('three local nicknames, separate targets, switching and deletion',async({page})=>{
  const issues = errors(page)
  await page.goto('/')
  const menu=page.getByRole('button',{name:/Switch profile/})
  for (const name of ['Rocket','Sammy']) {
    await menu.click()
    await page.getByRole('button',{name:'Add profile'}).click()
    await page.getByLabel(/Nickname/).fill(name)
    await page.getByLabel('Target level').selectOption('key')
    await page.getByRole('button',{name:'Save profile'}).click()
    await expect(page.getByRole('button',{name:/A2 Key/})).toHaveAttribute('aria-pressed','true')
  }
  await menu.click()
  await expect(page.getByText('Add profile')).toHaveCount(0)
  await page.getByRole('button',{name:'Edit Sammy'}).click()
  page.once('dialog',d=>d.accept())
  await page.getByRole('button',{name:'Delete profile'}).click()
  await menu.click()
  await page.getByRole('button',{name:/^Rocket/}).click()
  await page.reload()
  await expect(menu).toHaveAccessibleName(/Rocket/)
  expect(issues).toEqual([])
})

test('a topic drill leads to another question and remembers history after reload',async({page})=>{
  const issues = errors(page)
  await page.goto('/practice')
  await page.getByRole('button',{name:'Quick drills'}).press('Enter')
  await page.getByRole('combobox',{name:'Level'}).selectOption('preliminary')
  await page.getByRole('combobox',{name:'Topic'}).selectOption('Science & Tech')
  const question = page.locator('.drill-panel h2')
  await expect(page.getByText(/3 new questions left/)).toBeVisible()
  const initial = await question.innerText()
  await page.getByRole('link',{name:'Try this question'}).click()
  await page.getByRole('button',{name:'Type',exact:true}).click()
  await page.getByRole('button',{name:'Start practice'}).click()
  const url = page.url()
  const input = page.getByRole('textbox',{name:'Type your answer'})
  await input.fill('I prefer making robots because I can learn about electronics.')
  await input.press('Enter')
  await expect(page.getByTestId('instant-feedback').getByRole('status')).toContainText(/Band [0-5]\b/)
  await page.getByRole('button',{name:'See my report'}).click()
  const next = page.getByRole('link',{name:'Next question'})
  await next.click()
  await expect(page).not.toHaveURL(url)
  await expect(page.getByText('One question · Science & Tech')).toBeVisible()
  await page.goto('/practice?level=preliminary&bank=drills')
  await page.getByRole('combobox',{name:'Topic'}).selectOption('Science & Tech')
  await expect(question).not.toHaveText(initial)
  await expect(page.getByText(/2 new questions left/)).toBeVisible()
  expect(issues).toEqual([])
})
