// Exercise the actual Pages files. Intercept the model call in a disposable
// browser context so neither voice data nor a real key is needed for CI.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'

const server = process.argv[2] ? undefined : await preview({preview:{host:'127.0.0.1',port:0}})
const base = process.argv[2] || 'http://127.0.0.1:' + server.httpServer.address().port + '/Cambridge_English/'
let browser
try {
  browser = await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'],
  })
  const ctx = await browser.newContext({viewport:{width:360,height:800}})
  const key = 'synthetic-credential-for-tests'
  const calls = []
  const errors = []
  const transcript = 'I think the dog is on the bench.'
  const pronunciation = {
    sounds:'The start of think sounds close to /s/.',stress:'You emphasise bench.',
    intonation:'Your pitch falls at the end.',rhythm:'You link the words on the bench.',
    issues:[{skill:'th',word:'think',advice:'Let air pass gently between your teeth.'}],
  }
  ctx.on('request',req=>{
    if(req.url().includes('/api/') || req.url().includes(key) || req.url().includes('youtube.com'))
      errors.push('Unexpected request')
  })
  ctx.on('page',page=>{
    page.on('pageerror',error=>errors.push(error.message))
    page.on('console',msg=>{ if (msg.type()==='error') errors.push(msg.text().slice(0,150)) })
    page.setDefaultTimeout(18000)
  })
  await ctx.route('https://generativelanguage.googleapis.com/**',async route=>{
    const req=route.request()
    assert.equal(req.method(),'POST')
    assert.equal(req.headers()['x-goog-api-key'],key)
    assert.ok(!req.postData().includes(key))
    const data=req.postDataJSON()
    if (req.url().endsWith('/v1beta/interactions')) {
      assert.equal(data.model,'gemini-transcribe-1')
      assert.equal(data.store,false)
      assert.deepEqual(data.generation_config.transcription_config.mode,{type:'verbatim',timestamp_granularities:['word']})
      assert.equal(data.input[0].mime_type,'audio/wav')
      const probe = calls.length===0
      calls.push(probe ? 'probe-stt' : 'stt')
      if (!probe) assert.ok(data.generation_config.transcription_config.custom_vocabulary.includes('dog'))
      return route.fulfill({json:{status:'completed',model:'gemini-transcribe-1',steps:probe ? [] :
        [{type:'model_output',content:[{type:'text',text:transcript,annotations:[
          {type:'word_info',text:'think',start_offset:'0.1s',end_offset:'0.32s'},
        ]}]}]},headers:{'access-control-allow-origin':'*'}})
    }
    assert.ok(req.url().endsWith('/gemini-4-neon:generateContent'))
    const fields=data.generationConfig.responseSchema?.properties
    const clip=data.contents[0].parts.find(p=>p.inlineData)?.inlineData
    if(fields) {
      assert.equal(JSON.parse(data.contents[0].parts[0].text).tasks[0].transcript,transcript)
      assert.equal(clip.mimeType,'audio/wav')
      assert.equal(atob(clip.data.slice(0,16)).slice(0,4),'RIFF')
      assert.ok(clip.data.length>1200)
    } else assert.equal(clip,undefined)
    calls.push(fields ? fields.criteria ? 'session' : 'turn' : 'test')
    const text=!fields ? 'OK' : JSON.stringify(fields.criteria ? {
      audible:true,turnScores:[4],pronunciation,
      criteria:['Vocabulary & Grammar','Pronunciation','Interaction'].map(name=>({
        name,score:4,index:0,quote:'dog',note:'You described the dog.',advice:'Emphasise the new position on the bench.',
      })),
    } : {
      audible:true,transcript,score:4,quote:'dog',strength:'You described the dog.',
      advice:['Stress the position word.'],pronunciation:{...pronunciation,score:4},
    })
    await route.fulfill({json:{candidates:[{content:{parts:[{text}]}}]},headers:{'access-control-allow-origin':'*'}})
  })
  const learner=await ctx.newPage()
  await learner.goto(base)
  await learner.getByRole('button',{name:'Accessibility and sound settings'}).click()
  await learner.getByText('AI Scoring Settings',{exact:true}).click()
  const next=ctx.waitForEvent('page')
  await learner.getByRole('button',{name:'Open educator workspace'}).click()
  const page=await next
  const button=name=>page.getByRole('button',{name,exact:true})
  await expect(page).toHaveURL(/\/educator\.html$/)
  await expect(button('Choose a task')).toBeDisabled()
  await page.getByRole('checkbox').check()
  await expect(page.getByLabel('Speech recognition')).toHaveValue('gemini-transcribe-1')
  await expect(page.getByLabel('Audio scoring')).toHaveValue('gemini-4-hydrogen')
  await page.getByLabel('Audio scoring').selectOption('gemini-4-neon')
  await page.getByLabel('Gemini API key').fill(key)
  await button('Test Connection').click()
  await page.getByText(/^Connected to/).waitFor()
  await button('Save Key').click()
  await page.reload()
  await expect(page.getByLabel('Audio scoring')).toHaveValue('gemini-4-neon')
  await expect(page.getByRole('switch',{name:'Live captions'})).not.toBeChecked()
  await page.getByText('Key saved in this browser').waitFor()
  await expect(button('Choose a task')).toBeDisabled()
  await page.getByRole('checkbox').check()
  await button('Choose a task').click()
  await button('Start assessment').click()
  await button('Record answer').click()
  await button('Stop recording').waitFor()
  await expect.poll(()=>page.getByRole('meter').evaluate(el=>el.value),{timeout:12000}).toBeGreaterThan(0)
  await page.waitForTimeout(500)
  await button('Stop recording').click()
  await button('Review recording').click()
  const feedback=page.getByTestId('instant-feedback')
  await expect(feedback).toContainText('Gemini Audio-Scored')
  await expect(feedback).toContainText('Transcribed by Gemini Transcribe 1')
  await expect(feedback).toContainText('Gemini 4 Neon')
  const focus=feedback.locator('[data-pronunciation-skill=th]')
  await focus.getByText('YouTube lesson for adults').click()
  assert.equal(await focus.getByRole('link').getAttribute('href'),'https://www.youtube.com/watch?v=b4Aj3k65HSo')
  await button('View report').click()
  await expect(page.locator('[data-audio-review=session]')).toContainText('Individual sounds')
  assert.deepEqual(calls,['probe-stt','test','stt','turn','session'])
  const saved=await page.evaluate(()=>localStorage.getItem('speakup.v1')||'')
  assert.ok(!saved.includes(transcript) && !saved.includes(key))
  assert.ok(!await page.evaluate(()=>JSON.stringify(localStorage).includes('I think the dog')))
  await button('Finish').click()
  await button('Clear Key').click()
  assert.ok(!await page.evaluate(secret=>JSON.stringify(localStorage).includes(secret),key))
  await page.getByRole('checkbox').check()
  await button('Choose a task').click()
  await page.getByLabel('Level',{exact:true}).selectOption('advanced')
  await page.getByLabel('Part',{exact:true}).selectOption('2')
  await button('Start assessment').click()
  await page.evaluate(()=>document.documentElement.style.fontSize='200%')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  console.log('Educator Pages checks passed. Separate consent, key storage, connection, mic, rubric, matched lesson, clear and local mode.')
} finally {
  await browser?.close()
  await server?.close()
}
