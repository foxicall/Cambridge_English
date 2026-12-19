// Run with npm run test:bank-browser after the static production build.
// Use the real hash routes, audio packs, UI and local assessment engine.
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { allScenarios } = require('../src/lib/qbank/all.ts')
const { scenarioHref } = require('../src/lib/qbank/catalog.ts')
const { storageKey } = require('../src/lib/progress.ts')
const { rules } = require('../src/lib/rules.ts')
const server = await preview({preview:{host:'127.0.0.1',port:0,strictPort:true}})
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/Cambridge_English/'
let browser
let completed=0
let turns=0
try {
  browser = await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
  })
  // Keep separate profiles for the parallel browser sessions.
  const workers=3
  await Promise.all(Array.from({length:workers},async (_,worker)=>{
    const items=allScenarios.filter((_,i)=>i%workers===worker)
    await practise(items)
  }))
  assert.equal(completed,allScenarios.length)
  console.log('Complete',completed,'scenarios and',turns,'typed turns')
} finally {
  await browser?.close()
  await server.close()
}

async function practise(items) {
  const page = await browser.newPage({viewport:{width:360,height:800}})
  page.setDefaultTimeout(25000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{ if (msg.type()==='error') errors.push(msg.text()) })
  page.on('response',r=>{ if(r.status()>=400) errors.push(r.url()) })
  const button=name=>page.getByRole('button',{name,exact:true})
  const entry=page.getByRole('textbox',{name:'Type your answer'})
  const feedback=page.getByTestId('instant-feedback')
  const report=button('Print report')
  for(const item of items) {
    const url=base+'#'+scenarioHref(item)
    try {
      await page.goto(url)
      await page.getByText(item.title,{exact:false}).first().waitFor()
      await button('Type').click()
      await button('Start practice').click()
      const scores=new Map()
      for(const [i,turn] of item.turns.entries()){
        await page.locator('[role=progressbar][aria-valuenow="'+(i+1)+'"]').waitFor()
        assert.equal(await feedback.count(),0,'A new turn must start without feedback')
        if(turn.visual || turn.cover) {
          const board=page.locator('.sp-visual')
          await board.waitFor()
          if(turn.visual?.kind==='topic') await board.getByText(turn.visual.question,{exact:true}).waitFor()
          else if(turn.visual?.kind==='discussion') {
            // On phones the map hides its connector lines and stacks the illustrations.
            for (const label of turn.visual.items) {
              const option=board.getByRole('button').filter({hasText:label})
              await option.locator('svg:visible').first().waitFor()
            }
          } else await board.locator('svg:visible,img:visible').first().waitFor()
          await board.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())))
        }
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),turn.id)
        await entry.fill(turn.model)
        await entry.press('Enter')
        // Let the child finish the story before showing the feedback cards.
        const final=i===item.turns.length-1
        if(turn.visual?.kind!=='story' || final) {
          scores.set(turn.id,await checkFeedback(feedback,turn,item.level))
          if(turn.visual?.kind==='story') {
            const selector=page.getByRole('combobox',{name:'Review story picture'})
            assert.equal(await selector.inputValue(),String(turn.visual.active))
            for (const panel of item.turns.slice(0,i)) {
              await selector.selectOption(String(panel.visual.active))
              scores.set(panel.id,await checkFeedback(feedback,panel,item.level))
            }
          }
          await button(final?'See my report':'Next').click()
        }
        turns++
      }
      await report.waitFor()
      assert.equal(await page.locator('[data-turn-review]').count(),item.turns.length)
      const state=await page.evaluate(k=>{
        const {sessions,seenScenarios}=JSON.parse(localStorage.getItem(k)).profiles[0]
        return {session:sessions[0],latest:seenScenarios[0]}
      },storageKey)
      assert.equal(state.latest,item.id)
      const {session}=state
      assert.deepEqual(session.scenarioIds,[item.id])
      assert.equal(session.observations.length,item.turns.length)
      const {evaluation}=session
      const {minScore,maxScore,criteria}=rules[item.level]
      const validScore=value=>Number.isInteger(value) && value>=minScore && value<=maxScore
      assert.ok(validScore(evaluation.score),item.id+' session score')
      assert.deepEqual(evaluation.criteria.map(c=>c.name),criteria)
      assert.deepEqual(evaluation.turns.map(t=>t.turnId),item.turns.map(t=>t.id))
      for(const saved of evaluation.turns){
        assert.ok(validScore(saved.score),saved.turnId+' stored score')
        assert.equal(saved.score,scores.get(saved.turnId),saved.turnId)
        assert.ok(saved.advice.some(tip=>tip.trim()),saved.turnId+' stored advice')
        assert.ok(!('said' in saved || 'recordingKey' in saved || 'better' in saved))
      }
      assert.ok(!JSON.stringify(session).includes(item.sampleHighBandAnswer))
      assert.deepEqual(errors,[])
      if (++completed%10===0) console.log(completed,'completed through',item.id)
    } catch(error) {
      console.error('Failed',item.id, url, errors, (await page.locator('main').innerText()).slice(-450))
      throw error
    }
  }
  await page.close()
}

async function checkFeedback(feedback,turn,level) {
  await feedback.waitFor()
  const card=await feedback.evaluate(el=>({
    header:el.querySelector('[role=status]').innerText,
    text:el.innerText,
    answer:el.querySelector('p[dir=auto]')?.textContent,
    fits:document.documentElement.scrollWidth<=innerWidth,
  }))
  const match=card.header.match(level==='flyers' ? /([1-5]) shields?\b/ : /Band ([0-5])\b/)
  assert.ok(match,turn.id+' missing score: '+card.header)
  assert.equal(card.answer,turn.model,turn.id)
  for (const label of ['What you did well','Detailed advice','Better example','Hear example','Try saying it'])
    assert.ok(card.text.includes(label),turn.id+' missing '+label)
  assert.ok(card.fits,turn.id+' feedback is too wide')
  return Number(match[1])
}
