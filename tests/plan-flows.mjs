// Run after both Vite builds and on a running Next instance. All checkout
// interactions are isolated fixtures and no provider charge is attempted.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium,expect as baseExpect} from '@playwright/test'
import {preview} from 'vite'
import {AxeBuilder} from '@axe-core/playwright'

const expect=baseExpect.configure({timeout:18000})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
const servers=[]
async function vite(outDir) {
  const app=await preview({build:{outDir},preview:{host:'127.0.0.1',port:0}})
  servers.push(app)
  return 'http://127.0.0.1:'+app.httpServer.address().port+'/Cambridge_English/'
}
const errors=[]
async function mobile(){
  const context=await browser.newContext({viewport:{width:390,height:844},locale:'en-GB',isMobile:true,hasTouch:true})
  const p=await context.newPage()
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))})
  p.setDefaultTimeout(60000)
  return p
}
const button=(p,name)=>p.getByRole('button',{name,exact:true})
async function demo(url){
  const p=await mobile()
  const remote=[]
  p.on('request',r=>{if(r.url().includes('/api/') || r.method()!=='GET' || !r.url().startsWith(url))remote.push(r.url())})
  await p.goto(url)
  await button(p,'Accessibility and sound settings').click()
  await p.getByRole('link',{name:/Family plan/}).click()
  await p.getByRole('heading',{name:'SpeakUp Family'}).waitFor()
  await p.getByText(/Example prices only/).waitFor()
  await expect(p.getByText(/Save 33%/)).toBeVisible()
  const month=p.getByRole('radio',{name:/Monthly/})
  await month.focus()
  await p.keyboard.press('ArrowDown')
  await expect(p.getByRole('radio',{name:/Yearly/})).toBeChecked()
  await button(p,'Preview checkout').click()
  const modal=p.getByRole('dialog')
  await expect(modal).toContainText(/USD\s39\.99/)
  await expect(modal).toContainText('USD 0.00')
  await expect(p.locator('input:not([type=radio])')).toHaveCount(0)
  await p.keyboard.press('Escape')
  await expect(modal).not.toBeVisible()
  await expect(button(p,'Preview checkout')).toBeFocused()
  if(!process.argv[2]){
    const audit=await new AxeBuilder({page:p}).include('main').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
    assert.deepEqual(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[])
  }
  for(const locale of ['en','zh']){
    if(locale==='zh')await button(p,'繁體中文').click()
    for(const width of [1440,768,390,320]){
      await p.setViewportSize({width,height:900})
      for(const size of [100,200]){
        await p.evaluate(value=>{document.documentElement.style.fontSize=value+'%'},size)
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),locale+' '+width+' '+size)
      }
    }
    await p.evaluate(()=>{document.documentElement.style.fontSize=''})
  }
  await p.reload()
  await button(p,'預覽結帳').click()
  await button(p,'完成').click()
  await button(p,'Accessibility and sound settings').click()
  await p.getByRole('switch',{name:'High contrast'}).click()
  await button(p,'Close').click()
  await expect(p.locator('html')).toHaveAttribute('data-contrast','true')
  await p.locator('main ol a').first().click()
  await button(p,'Type').waitFor()
  await expect(p.getByRole('button',{name:/結帳/})).toHaveCount(0)
  assert.deepEqual(remote,[])
  await p.context().close()
  console.log('Pages preview, keyboard, Traditional Chinese, contrast, 200% text, free lesson and no billing requests passed')
}

async function play(url){
  const p=await mobile()
  const posts=[]
  p.on('request',r=>{if(r.url().includes('/api/') || r.method()!=='GET' || !r.url().startsWith(url))posts.push(r.url())})
  await p.addInitScript(()=>{
    window.mockState='inactive'
    window.actions=[]
    window.SpeakUpPlay={
      postMessage(text){
        const {id,action,plan}=JSON.parse(text)
        window.actions.push([action,plan])
        const status=action==='catalog'?'ready':action==='manage'?'opened':action==='buy'?'pending':window.mockState
        const reply={id,status,prices:{monthly:'HK$38.00',yearly:'HK$338.00'},plan:'yearly',expiresAt:new Date(Date.now()+86400000).toISOString()}
        setTimeout(()=>this.onmessage({data:JSON.stringify(reply)}),10)
      },
    }
  })
  await p.goto(url+'#/plans')
  await expect(p.locator('main')).toContainText('HK$38.00')
  await expect(p.locator('main')).not.toContainText(/Google Pay|Stripe|USD/)
  await p.getByRole('radio',{name:/Yearly/}).check()
  await button(p,'Review subscription').click()
  const pay=button(p,'Continue to Google Play')
  await expect(pay).toBeDisabled()
  await p.getByRole('checkbox').check()
  await pay.click()
  await expect(p.locator('main')).toContainText('Payment pending')
  assert.deepEqual(await p.evaluate(()=>window.actions.map(([action])=>action)),['restore','catalog','buy'])
  assert.equal(await p.evaluate(()=>window.actions.at(-1)[1]),'yearly')
  await p.evaluate(()=>{window.mockState='active'})
  await button(p,'Restore purchases').click()
  await p.getByText('Family is active').waitFor()
  await button(p,'Print').waitFor()
  await button(p,'Manage or cancel').click()
  await p.getByRole('checkbox').check()
  await pay.click()
  await expect.poll(()=>p.evaluate(()=>window.actions.at(-1)[0])).toBe('manage')
  await p.evaluate(()=>{window.mockState='unavailable'})
  await button(p,'Restore purchases').click()
  await p.getByText('Billing unavailable').waitFor()
  await expect(p.getByText('Family is active')).toHaveCount(0)
  assert.deepEqual(posts,[])
  await p.context().close()
  console.log('Play-only bridge, local prices, adult check, pending, restored access, management and unavailable states passed')
}

async function web(url){
  const p=await mobile()
  let state='free'
  const bodies=[]
  await p.route('**/api/billing/web/**',r=>{
    if(r.request().url().endsWith('/status'))return r.fulfill({json:{
      enabled:true,state,prices:{monthly:{currency:'GBP',amount:450},yearly:{currency:'GBP',amount:4200}},
      access:state==='active',canManage:state!=='free',plan:'yearly',periodEnd:Math.floor(Date.now()/1000)+86400,
    }})
    bodies.push(r.request().postDataJSON())
    // A mistaken destination must be rejected before navigation.
    return r.fulfill({json:{url:'https://example.invalid/'}})
  })
  await p.goto(url+'/plans?checkout=success')
  await expect(p.locator('main')).toContainText('Waiting for payment confirmation')
  await expect(p.locator('main')).not.toContainText('Family is active')
  await p.getByRole('radio',{name:/Yearly/}).check()
  await button(p,'Review subscription').click()
  await p.getByRole('checkbox').check()
  await button(p,'Continue to test checkout').click()
  await p.getByText('Billing unavailable').waitFor()
  assert.deepEqual(bodies,[{plan:'yearly',adult:true,currency:'GBP',amount:4200}])
  state='active'
  await button(p,'Refresh status').click()
  await p.getByText('Family is active').waitFor()
  await button(p,'Print').waitFor()
  state='past_due'
  await button(p,'Refresh status').click()
  await p.getByText('Payment needs attention').waitFor()
  await expect(button(p,'Print')).toHaveCount(0)
  await p.context().close()
  console.log('Next test checkout, totals, blocked bad redirect, forged success, active and overdue states passed')
}

try{
  if(process.argv[2])await demo(process.argv[2])
  else{
    await demo(await vite('dist'))
    await play(await vite('dist-play'))
    await web(process.env.NEXT_TEST_ORIGIN||'http://localhost:3000')
  }
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  for(const s of servers)await s.close()
}
