import assert from 'node:assert/strict'
import test, {type TestContext} from 'node:test'
import Stripe from 'stripe'
import { NextRequest } from 'next/server'
import { GET as status } from '../src/app/api/billing/web/status/route'
import { POST as checkout } from '../src/app/api/billing/web/checkout/route'
import { POST as portal } from '../src/app/api/billing/web/portal/route'
import { POST as webhook } from '../src/app/api/billing/web/webhook/route'

const origin = 'https://practice.example'
const settings = {
  STRIPE_SECRET_KEY: 'sk_test_' + 'synthetic',
  STRIPE_MONTHLY_PRICE_ID: 'price_monthly', STRIPE_YEARLY_PRICE_ID: 'price_annual',
  STRIPE_WEBHOOK_SECRET: 'whsec_' + 'synthetic',
  BILLING_WEB_ORIGIN: origin, BILLING_COOKIE_SECRET: 'synthetic'.repeat(5),
}
const adult = {adult: true}
const monthly = {...adult, plan: 'monthly', amount: 499, currency: 'USD'}
const yearly = {...adult, plan: 'yearly', amount: 3999, currency: 'USD'}
const customer = 'cus_demo'
const expiry = Math.floor(Date.now() / 1000) + 86400
const cookie = (res: Response) => res.headers.get('set-cookie')!.split(';')[0]

function request(cookie = '', body?: unknown, headers: Record<string, string> = {}) {
  const post = body !== undefined
  return new NextRequest(origin + '/plans?checkout=success&customer=cus_forged', {
    method: post ? 'POST' : 'GET',
    headers: {cookie, 'content-type': 'application/json', ...(post ? {origin} : {}), ...headers},
    body: post ? JSON.stringify(body) : undefined,
  })
}

// Run the real Stripe SDK against an isolated test transport. No requests
// leave the process, including on an accidentally credentialed workstation.
function merchant(t: TestContext) {
  const original = {...process.env}
  Object.assign(process.env, settings)
  t.after(() => {
    for (const key of Object.keys(settings)) {
      if (original[key] === undefined) delete process.env[key]
      else process.env[key] = original[key]
    }
  })
  const metadata = {speakup_owner: '', speakup_state: ''}
  const previous: Record<string, unknown>[] = []
  const subscription = {
    livemode: false, customer, metadata, status: 'active', pause_collection: null,
    items: {data: [{price:{id:'price_monthly',livemode:false},quantity:1,current_period_end:expiry}]},
    latest_invoice: {customer,livemode:false,status:'paid',amount_paid:499},
    cancel_at: null, cancel_at_period_end: false,
  }
  const api = {
    subscribed: false, priceError: false, invalidPrice: false,
    checkoutHost: 'checkout.stripe.com', portalHost: 'billing.stripe.com',
    subscription, metadata, previous,
    calls: [] as {path: string, params: URLSearchParams, headers: Headers}[],
  }
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    const location = new URL(url)
    assert.equal(location.origin, 'https://api.stripe.com')
    assert.equal(init.cache, 'no-store')
    assert.equal(init.redirect, 'error')
    const path = init.method + ' ' + location.pathname
    const params = init.method === 'GET' ? location.searchParams : new URLSearchParams(String(init.body))
    api.calls.push({path, params, headers:new Headers(init.headers)})
    if (path.startsWith('GET /v1/prices/')) {
      if (api.priceError) return Response.json({error: {message:'private provider error'}}, {status:403})
      const id = location.pathname.split('/').pop()
      const month = id === settings.STRIPE_MONTHLY_PRICE_ID
      const amount = month ? monthly.amount : yearly.amount
      return Response.json({
        id, livemode:false, active:true, currency:'usd', billing_scheme:'per_unit', type:'recurring',
        recurring:{interval:month?'month':'year', interval_count:api.invalidPrice?2:1, usage_type:'licensed'},
        unit_amount:amount, unit_amount_decimal:String(amount),
      })
    }
    if (path === 'POST /v1/customers') metadata.speakup_owner = params.get('metadata[speakup_owner]')!
    if (path === 'POST /v1/customers/cus_demo') metadata.speakup_state = params.get('metadata[speakup_state]')!
    if (path.endsWith('/v1/customers') || path.endsWith('/v1/customers/cus_demo'))
      return Response.json({id:customer, metadata, livemode:false})
    if (path === 'GET /v1/subscriptions') {
      assert.equal(params.get('customer'), customer)
      assert.equal(params.get('expand[0]'), 'data.latest_invoice')
      return Response.json({object:'list', data:api.subscribed?[subscription]:[], has_more:false})
    }
    if (path === 'GET /v1/checkout/sessions')
      return Response.json({object:'list', data:previous, has_more:false})
    if (path.endsWith('/expire')) {
      previous[0].status = 'expired'
      return Response.json(previous[0])
    }
    if (path === 'POST /v1/checkout/sessions') {
      const id = 'cs_test_fake' + previous.length
      const price = params.get('line_items[0][price]')
      const record = {
        id, customer, mode:'subscription', status:'open', livemode:false, currency:'usd',
        amount_total:price==='price_monthly'?499:3999,
        metadata:{speakup_owner:params.get('metadata[speakup_owner]'), speakup_price:price},
        url:'https://' + api.checkoutHost + '/c/pay/' + id, cancel_url:params.get('cancel_url'),
        success_url:params.get('success_url'),
      }
      previous.unshift(record)
      return Response.json(record)
    }
    if (path === 'POST /v1/billing_portal/sessions')
      return Response.json({customer,livemode:false,url:'https://' + api.portalHost + '/p/session/test'})
    throw Error('Unexpected provider request')
  })
  return api
}

test('web subscriptions are disabled without complete test-mode configuration', async t => {
  const {calls} = merchant(t)
  for (const override of [
    {STRIPE_SECRET_KEY:''}, {STRIPE_SECRET_KEY:'sk_' + 'live_disabled'},
    {STRIPE_WEBHOOK_SECRET:''}, {BILLING_COOKIE_SECRET:'short'},
    {BILLING_WEB_ORIGIN:'https://unsafe.example/redirect'}, {BILLING_WEB_ORIGIN:'http://not-local.example'},
    {STRIPE_YEARLY_PRICE_ID:settings.STRIPE_MONTHLY_PRICE_ID},
  ]) {
    Object.assign(process.env, settings, override)
    const response = await status(request())
    assert.deepEqual(await response.json(), {enabled:false, state:'free', access:false, canManage:false})
    assert.equal(response.headers.get('set-cookie'), null)
    for (const doPost of [checkout, portal, webhook]) assert.equal((await doPost(request('',monthly))).status, 503)
  }
  assert.equal(calls.length, 0)
})

test('checkout requires the correct origin, adult confirmation, price review and an authenticated guest', async t => {
  const {calls} = merchant(t)
  const first = await status(request())
  const guest = cookie(first)
  assert.match(first.headers.get('cache-control')!, /no-store/)
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=lax', 'Path=/']) assert.ok(first.headers.get('set-cookie')!.includes(flag))
  assert.deepEqual(await first.json(), {
    enabled:true,state:'free',access:false,canManage:false,
    prices:{monthly:{amount:499,currency:'USD'}, yearly:{amount:3999,currency:'USD'}},
  })
  assert.equal((await checkout(request('',monthly))).status, 401)
  assert.equal((await checkout(request(guest+'X',monthly))).status, 401)
  const rejectedHeaders: Record<string,string>[] = [
    {origin:'https://other.example'}, {'sec-fetch-site':'cross-site'}, {host:'other.example'},
  ]
  for (const headers of rejectedHeaders) assert.equal((await checkout(request(guest, monthly, headers))).status, 403)
  for (const bad of [{...monthly,adult:false}, {...monthly,plan:'weekly'}, {...monthly,customer}, {...monthly,transcript:'x'}])
    assert.equal((await checkout(request(guest,bad))).status, 400)
  assert.equal((await checkout(request(guest,'x'.repeat(2000)))).status, 413)
  assert.equal((await portal(request(guest,adult))).status, 409)
  assert.equal(calls.length, 2)
  for (const mismatch of [{amount:1},{currency:'HKD'}])
    assert.equal((await checkout(request(guest,{...monthly,...mismatch}))).status,409)
  assert.ok(calls.every(r => r.path.startsWith('GET /v1/prices/')))
})

test('hosted card checkout locks the price, reuses open sessions and expires a replaced plan', async t => {
  const api = merchant(t)
  const guest = cookie(await status(request()))
  const first = await checkout(request(guest,monthly))
  assert.equal(first.status, 200)
  const bound = cookie(first)
  const redirect = await first.json()
  assert.deepEqual(redirect,{url:'https://checkout.stripe.com/c/pay/cs_test_fake0'})
  const {params, headers} = api.calls.at(-1)!
  assert.match(headers.get('idempotency-key')!, /-first$/)
  assert.equal(params.get('mode'), 'subscription')
  assert.equal(params.get('ui_mode'), 'hosted_page')
  assert.equal(params.get('line_items[0][price]'), 'price_monthly')
  assert.equal(params.get('line_items[0][quantity]'), '1')
  assert.equal(params.get('allowed_payment_method_types[0]'), 'card')
  assert.equal(params.get('adaptive_pricing[enabled]'), 'false')
  assert.equal(params.get('success_url'), origin + '/plans?checkout=success')
  assert.equal(params.get('cancel_url'), origin + '/plans?checkout=cancelled')
  assert.equal(params.get('subscription_data[metadata][speakup_owner]'), api.metadata.speakup_owner)
  assert.equal((await (await status(request(bound))).json()).access,false)
  assert.deepEqual(await (await checkout(request(bound, monthly))).json(), redirect)
  assert.equal(api.previous.length, 1)
  assert.equal((await checkout(request(bound, yearly))).status,200)
  assert.equal(api.previous[1].status,'expired')
  assert.equal(api.calls.at(-1)!.params.get('line_items[0][price]'), 'price_annual')
  assert.match(api.calls.at(-1)!.headers.get('idempotency-key')!, /-cs_test_fake0$/)
})

test('current paid access follows fresh Stripe evidence and cancellation. Portal remains available on price errors', async t => {
  const api = merchant(t)
  const guest = cookie(await status(request()))
  const bound = cookie(await checkout(request(guest,monthly)))
  api.subscribed = true
  api.previous[0].status = 'complete'
  const lookup = async () => (await status(request(bound))).json()
  assert.equal((await lookup()).access,true)
  assert.equal((await lookup()).periodEnd,expiry)
  assert.equal((await checkout(request(bound,yearly))).status,409)
  api.subscription.cancel_at_period_end = true
  assert.equal((await lookup()).renews, false)
  api.subscription.latest_invoice.status = 'open'
  assert.equal((await lookup()).access,false)
  api.subscription.latest_invoice.status = 'paid'
  api.subscription.items.data[0].price.id = 'price_unrecognised'
  assert.equal((await lookup()).access,false)
  api.subscription.items.data[0].price.id = 'price_monthly'
  api.subscription.items.data[0].current_period_end = 1
  assert.equal((await lookup()).access,false)
  for (const state of ['past_due','trialing','incomplete','canceled','unpaid']) {
    api.subscription.status = state
    assert.equal((await lookup()).access,false)
    if (state === 'past_due' || state === 'canceled') assert.equal((await lookup()).state,state)
  }
  api.priceError = true
  assert.equal((await lookup()).canManage,true)
  assert.equal((await lookup()).enabled,true)
  assert.equal((await portal(request(bound, {adult:false}))).status,400)
  assert.deepEqual(await (await portal(request(bound, adult))).json(), {url:'https://billing.stripe.com/p/session/test'})
  assert.equal(api.calls.at(-1)!.params.get('return_url'), origin + '/plans?checkout=managed')
  api.portalHost = 'billing.stripe.com.untrusted.example'
  assert.equal((await portal(request(bound,adult))).status,503)
  api.metadata.speakup_owner = 'different'
  assert.equal((await portal(request(bound,adult))).status,503)
})

test('unsafe destinations, nonstandard recurrence and Stripe error text fail closed', async t => {
  const api = merchant(t)
  api.invalidPrice = true
  assert.equal((await status(request())).status,503)
  api.invalidPrice = false
  api.checkoutHost = 'checkout.stripe.com.untrusted.example'
  const guest = cookie(await status(request()))
  assert.equal((await checkout(request(guest,monthly))).status,503)
  api.priceError = true
  const error = await status(request())
  assert.equal(error.status,502)
  assert.doesNotMatch(await error.text(),/private provider|sk_test_|whsec_/i)
})

test('signed test webhooks reject tampering and reconcile current status idempotently on duplicate and delayed events', async t => {
  const api = merchant(t)
  api.metadata.speakup_owner = 'a'.repeat(48)
  api.subscribed = true
  const payload = {
    id:'evt_demo', object:'event', livemode:false, type:'customer.subscription.deleted',
    data:{object:{customer,status:'canceled'}},
  }
  function signed(event: unknown, timestamp = Math.floor(Date.now()/1000)) {
    return {'stripe-signature':Stripe.webhooks.generateTestHeaderString({
      payload:JSON.stringify(event), secret:settings.STRIPE_WEBHOOK_SECRET, timestamp,
    })}
  }
  const live = {...payload,livemode:true}
  assert.equal((await webhook(request('',payload))).status,400)
  assert.equal((await webhook(request('',live,signed(payload)))).status,400)
  assert.equal((await webhook(request('',live,signed(live)))).status,400)
  assert.equal((await webhook(request('',payload,signed(payload,1)))).status,400)
  assert.equal(api.calls.length,0)
  for (let attempt = 0; attempt < 2; attempt++)
    assert.equal((await webhook(request('',payload,signed(payload)))).status,200)
  assert.equal(api.metadata.speakup_state, 'active')
  const writes = api.calls.filter(r=>r.path === 'POST /v1/customers/cus_demo')
  assert.equal(writes.length,1)
  assert.equal(writes[0].headers.get('idempotency-key'),'speakup-sync-evt_demo-active')
})

test('a guest token expires and cannot be transplanted to another deployment', async t => {
  const {calls} = merchant(t)
  const guest = cookie(await status(request()))
  process.env.BILLING_WEB_ORIGIN = 'https://another.example'
  const differentSite = new NextRequest('https://another.example/api/billing/web/checkout',{
    method:'POST', headers:{origin:'https://another.example',cookie:guest,'content-type':'application/json'},
    body:JSON.stringify(monthly),
  })
  assert.equal((await checkout(differentSite)).status,401)
  process.env.BILLING_WEB_ORIGIN = origin
  const future = Date.now() + 31 * 60 * 1000
  t.mock.method(Date, 'now', () => future)
  assert.equal((await checkout(request(guest,monthly))).status,401)
  assert.equal(calls.length,2)
})

test('a completed checkout without a confirmed subscription cannot be repurchased or grant access', async t => {
  const api = merchant(t)
  const guest = cookie(await status(request()))
  const bound = cookie(await checkout(request(guest,yearly)))
  api.previous[0].status = 'complete'
  assert.equal((await (await status(request(bound))).json()).access,false)
  assert.equal((await checkout(request(bound,monthly))).status,409)
  assert.equal(api.previous.length,1)
})
