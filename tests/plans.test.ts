import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {active, formatOffers, preview, weeklyPlan} from '../src/lib/billing/offers'
import {entitlement} from '../src/lib/billing/play'
import {redirectUrl} from '../src/lib/billing/web'
import {levels} from '../src/lib/rules'
import {examRoute} from '../src/lib/examRoute'
import type {Session} from '../src/lib/types'

test('show the total in currency units, round savings down and never compare across currencies',()=>{
  assert.match(preview.prices!.yearly,/USD\s39\.99/)
  assert.equal(preview.savings,33)
  for (const [currency,amount] of [['USD',5990],['EUR',2499]] as const) {
    assert.equal(formatOffers({monthly:{currency:'USD',amount:499},yearly:{currency,amount}}).savings,0)
  }
  assert.equal(active(preview),false)
})

test('an expired, unknown or pending receipt cannot start Family',()=>{
  const expiresAt=new Date(Date.now()+100000).toISOString()
  assert.equal(active(entitlement({id:'1',status:'active',plan:'monthly',expiresAt})),true)
  assert.equal(active(entitlement({id:'1',status:'active',plan:'monthly',expiresAt}),Date.parse(expiresAt)),false)
  assert.equal(active(entitlement({id:'1',status:'active',expiresAt})),false)
  assert.equal(active(entitlement({id:'1',status:'pending',plan:'yearly',expiresAt})),false)
  assert.equal(active(entitlement({id:'1',status:'inactive',plan:'monthly',expiresAt})),false)
})

test('redirects stay at the intended provider hostname and use HTTPS',()=>{
  const allowed='https://checkout.stripe.com/c/pay/example'
  assert.equal(redirectUrl({url:allowed},'checkout.stripe.com'),allowed)
  for(const url of ['http://checkout.stripe.com','https://checkout.stripe.com.example.org','https://wrong@checkout.stripe.com','https://billing.stripe.com']){
    assert.throws(()=>redirectUrl({url},'checkout.stripe.com'))
  }
})

test('all level planners generate three distinct valid activities, rotate and use Monday boundaries',()=>{
  const day=new Date(2026,11,27,12)
  for(const level of levels){
    const profile={level,sessions:[]}
    const {tasks,start}=weeklyPlan(profile,day)
    assert.equal(start.getDate(),21)
    assert.equal(new Set(tasks.map(t=>t.set)).size,3)
    assert.deepEqual(tasks.map(t=>t.day.getDay()),[1,3,5])
    for (const task of tasks) {
      const url=new URL(task.href,'https://practice.example')
      const route=examRoute(url.pathname.split('/')[2],Object.fromEntries(url.searchParams))
      assert.deepEqual([route?.mode,route?.level,route?.part,route?.set],['practice',level,task.part,task.set])
    }
    assert.notDeepEqual(weeklyPlan(profile,new Date(2026,11,28)).tasks.map(t=>t.set),tasks.map(t=>t.set))
  }
})

test('weekly summaries are scoped to level, hide learner details and prioritise fresh material',()=>{
  const date=new Date(2026,11,24,14)
  const start=weeklyPlan({level:'flyers',sessions:[]},date)
  const record={id:'private',set:start.tasks[0].set,level:'flyers',seconds:91,date:date.toISOString()} as Session
  const sessions:Session[]=[record,{...record,level:'first'}, {...record,date:new Date(2026,11,20).toISOString()},
    {...record,date:new Date(2026,11,28).toISOString()}]
  const current=weeklyPlan({level:'flyers',sessions},date)
  assert.equal(current.sessions,1)
  assert.equal(current.minutes,2)
  assert.notEqual(current.tasks[0].set,record.set)
  assert.ok(!JSON.stringify(current).includes('private'))
})

test('billing never requests card numbers or learner evidence in the client',()=>{
  for(const file of ['web.ts','play.ts']){
    const source=readFileSync(new URL('../src/lib/billing/'+file,import.meta.url),'utf8')
    assert.doesNotMatch(source,/cardNumber|localStorage|transcript|recording|profile\.|purchaseToken/)
  }
})
