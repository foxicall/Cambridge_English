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
  const next=page.getByRole('button',{name:/^(Next|See my report)$/})
  const report=button('Print report')
  for(const item of items) {
    const url=base+'#'+scenarioHref(item)
    try {
      await page.goto(url)
      await page.getByText(item.title,{exact:false}).first().waitFor()
      await button('Type').click()
      await button('Start practice').click()
      for(const [i,turn] of item.turns.entries()){
        await page.locator('[role=progressbar][aria-valuenow="'+(i+1)+'"]').waitFor()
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
        if(await next.isVisible()) await next.click()
        turns++
      }
      await report.waitFor()
      const state=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).profiles[0],storageKey)
      assert.equal(state.seenScenarios[0],item.id)
      assert.deepEqual(state.sessions[0].scenarioIds,[item.id])
      assert.equal(state.sessions[0].observations.length,item.turns.length)
      assert.ok(!JSON.stringify(state.sessions[0]).includes(item.sampleHighBandAnswer))
      assert.deepEqual(errors,[])
      if (++completed%10===0) console.log(completed,'completed through',item.id)
    } catch(error) {
      console.error('Failed',item.id, url, errors, (await page.locator('main').innerText()).slice(-450))
      throw error
    }
  }
  await page.close()
}
