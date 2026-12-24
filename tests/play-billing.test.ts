import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import test, { type TestContext } from 'node:test'
import { JWT } from 'google-auth-library'
import { HEAD, POST } from '../src/app/api/billing/play/route'

// A fresh ephemeral fixture exercises the same PEM checks as deployment.
const fixture = generateKeyPairSync('rsa', {modulusLength: 2048}).privateKey
  .export({type: 'pkcs8', format: 'pem'}).toString().replaceAll('\n', '\\n')
const url = 'https://speak.test/api/billing/play'
const receipt = {productId: 'speakup_monthly', purchaseToken: 'fictional_purchase.token-1234'}
const expiresAt = '2099-12-01T12:00:00.000Z'
const item = {
  productId: receipt.productId, expiryTime: expiresAt,
  autoRenewingPlan: {autoRenewEnabled: true}, offerDetails: {basePlanId: 'monthly'},
}
const paid = {
  subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
  acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED',
  lineItems: [item], testPurchase: {},
}
const pendingAck = {...paid, acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING'}

function request(data: unknown = receipt, headers: Record<string, string> = {}) {
  return new Request(url, {
    method: 'POST', headers: {'Content-Type': 'application/json', ...headers}, body: JSON.stringify(data),
  })
}

type Call = {url: string, method: string, signal: AbortSignal, retry: boolean, redirect: string, data?: object}
function publisher(t: TestContext, ...responses: {status: number, data?: unknown}[]) {
  for (const [key, value] of Object.entries({
    PLAY_BILLING_MODE: 'test', PLAY_SERVICE_ACCOUNT_EMAIL: 'service@example.iam.gserviceaccount.com',
    PLAY_SERVICE_ACCOUNT_PRIVATE_KEY: fixture,
  })) {
    const previous = process.env[key]
    process.env[key] = value
    t.after(() => {
      if (previous === undefined) delete process.env[key]
      else process.env[key] = previous
    })
  }
  const calls: Call[] = []
  t.mock.method(JWT.prototype, 'request', async function(this: JWT, call: Call) {
    calls.push(call)
    assert.deepEqual(this.scopes, ['https://www.googleapis.com/auth/androidpublisher'])
    const response = responses.shift()
    if (!response) throw Error('Provider ' + receipt.purchaseToken + ' fixture-only')
    return response
  })
  return calls
}

test('Play rejects browser requests, client privileges, forged plans, bad token paths and oversized bodies before auth', async t => {
  const calls = publisher(t)
  for (const value of [
    {}, {...receipt, productId: 'speakup_lifetime'}, {...receipt, active: true},
    {...receipt, mode: 'live'}, {...receipt, packageName: 'org.example.app'},
    {...receipt, purchaseToken: '../another-token/secret'}, {...receipt, purchaseToken: ''},
  ]) assert.equal((await POST(request(value))).status, 400)
  assert.equal((await POST(request(receipt, {'Content-Type': 'text/plain'}))).status, 400)
  assert.equal((await POST(request(receipt, {origin: 'https://speak.test'}))).status, 403)
  assert.equal((await POST(request(receipt, {'sec-fetch-site': 'cross-site'}))).status, 403)
  assert.equal((await POST(request(receipt, {'content-length': '1000000'}))).status, 413)
  assert.equal((await POST(request({...receipt, purchaseToken: 'x'.repeat(5200)}))).status, 413)
  assert.equal(calls.length, 0)
})

test('Play readiness reveals only the configured mode and package and never contacts Google', t => {
  const calls = publisher(t)
  for (const mode of ['test', 'live']) {
    process.env.PLAY_BILLING_MODE = mode
    const check = HEAD()
    assert.equal(check.status, 204)
    assert.equal(check.body, null)
    assert.equal(check.headers.get('x-play-package'), 'io.github.foxicall.speakup')
    assert.equal(check.headers.get('x-play-mode'), mode)
    assert.match(check.headers.get('cache-control') ?? '', /no-store/)
    assert.doesNotMatch(JSON.stringify(Array.from(check.headers)), /fixture-only|service@example/)
  }
  process.env.PLAY_SERVICE_ACCOUNT_PRIVATE_KEY = 'malformed'
  assert.equal(HEAD().status, 503)
  process.env.PLAY_SERVICE_ACCOUNT_PRIVATE_KEY = fixture
  process.env.PLAY_SERVICE_ACCOUNT_EMAIL = 'malformed'
  assert.equal(HEAD().status, 503)
  delete process.env.PLAY_SERVICE_ACCOUNT_EMAIL
  assert.equal(HEAD().status, 503)
  assert.equal(HEAD().headers.get('x-play-mode'), null)
  assert.equal(calls.length, 0)
})

test('Play mode requires explicit opt-in and server credentials', async t => {
  const calls = publisher(t)
  for (const mode of ['on', 'off', '', 'production']) {
    process.env.PLAY_BILLING_MODE = mode
    assert.equal((await POST(request())).status, 503)
  }
  process.env.PLAY_BILLING_MODE = 'test'
  delete process.env.PLAY_SERVICE_ACCOUNT_PRIVATE_KEY
  assert.equal((await POST(request())).status, 503)
  assert.equal(calls.length, 0)
})

test('Play verifies against the fixed package and acknowledges only once across purchase and restore', async t => {
  const calls = publisher(t, {status: 200, data: pendingAck}, {status: 204}, {status: 200, data: paid})
  for (let i = 0; i < 2; i++) {
    const res = await POST(request())
    assert.equal(res.status, 200)
    assert.match(res.headers.get('cache-control') ?? '', /no-store/)
    assert.equal(res.headers.get('access-control-allow-origin'), null)
    assert.deepEqual(await res.json(), {active: true, expiresAt})
  }
  const root = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/io.github.foxicall.speakup/purchases/'
  const read = root + 'subscriptionsv2/tokens/' + receipt.purchaseToken
  const write = root + 'subscriptions/speakup_monthly/tokens/' + receipt.purchaseToken + ':acknowledge'
  assert.deepEqual(calls.map(c => [c.method, c.url]), [['GET', read], ['POST', write], ['GET', read]])
  assert.deepEqual(calls[1].data, {})
  assert.ok(calls.every(c => c.signal instanceof AbortSignal && c.redirect === 'error' && c.retry === false))
})

test('Play test purchases cannot unlock live access and live purchases cannot be acknowledged in test mode', async t => {
  const live = {...pendingAck, testPurchase: undefined}
  const calls = publisher(t, {status: 200, data: live}, {status: 200, data: pendingAck},
    {status: 200, data: {...live, lineItems: [{...item, productId: 'speakup_yearly', offerDetails: {basePlanId: 'yearly'}}]}}, {status: 200})
  assert.equal((await POST(request())).status, 422)
  process.env.PLAY_BILLING_MODE = 'live'
  assert.equal((await POST(request())).status, 422)
  const result = await POST(request({...receipt, productId: 'speakup_yearly'}))
  assert.deepEqual(await result.json(), {active: true, expiresAt})
  assert.deepEqual(calls.map(c => c.method), ['GET', 'GET', 'GET', 'POST'])
  assert.match(calls.at(-1)!.url, /subscriptions\/speakup_yearly\//)
})

test('Play preserves paid cancellation and grace periods, revokes access on expiry, hold, pause and pending states', async t => {
  const states = ['CANCELED', 'IN_GRACE_PERIOD', 'PENDING', 'PAUSED', 'ON_HOLD', 'EXPIRED',
    'UNSPECIFIED', 'PENDING_PURCHASE_CANCELED', 'UNKNOWN']
  const past = '2011-12-01T12:00:00.000Z'
  const calls = publisher(t, ...states.map(state => ({status: 200, data: {
    ...paid, subscriptionState: 'SUBSCRIPTION_STATE_' + state,
    lineItems: [{...item, autoRenewingPlan: {autoRenewEnabled: state !== 'CANCELED'}}],
  }})), {status: 200, data: {...pendingAck, lineItems: [{...item, expiryTime: past}]}})
  for (const state of states) {
    const active = state === 'CANCELED' || state === 'IN_GRACE_PERIOD'
    assert.deepEqual(await (await POST(request())).json(), {active, expiresAt}, state)
  }
  assert.deepEqual(await (await POST(request())).json(), {active: false, expiresAt: past})
  assert.ok(calls.every(c => c.method === 'GET'))
})

test('Play does not acknowledge unmatched plans, ambiguous lines, invalid evidence or pending payment', async t => {
  const invalid = [
    {...pendingAck, lineItems: [{...item, productId: 'speakup_yearly'}]},
    {...pendingAck, lineItems: [{...item, offerDetails: {basePlanId: 'yearly'}}]},
    {...pendingAck, lineItems: [item, item]}, {...pendingAck, lineItems: []},
    {...pendingAck, lineItems: [{...item, expiryTime: 'never'}]},
    {...pendingAck, acknowledgementState: 'ACKNOWLEDGEMENT_STATE_UNSPECIFIED'},
  ]
  const calls = publisher(t, ...invalid.map(data => ({status: 200, data})),
    {status: 200, data: {...pendingAck, subscriptionState: 'SUBSCRIPTION_STATE_PENDING'}})
  for (const value of invalid) assert.ok(!(await POST(request())).ok, JSON.stringify(value))
  assert.deepEqual(await (await POST(request())).json(), {active: false, expiresAt})
  assert.ok(calls.every(c => c.method === 'GET'))
})

test('Play resolves concurrent acknowledgements by re-reading ownership and expiry, without repeating writes', async t => {
  const calls = publisher(t,
    {status: 200, data: pendingAck}, {status: 409}, {status: 200, data: paid},
    {status: 200, data: pendingAck}, {status: 400}, {status: 200, data: pendingAck},
    {status: 200, data: pendingAck}, {status: 409}, {status: 200, data: {...paid, subscriptionState: 'SUBSCRIPTION_STATE_EXPIRED'}},
  )
  assert.deepEqual(await (await POST(request())).json(), {active: true, expiresAt})
  assert.equal((await POST(request())).status, 502)
  assert.deepEqual(await (await POST(request())).json(), {active: false, expiresAt})
  assert.equal(calls.filter(c => c.method === 'POST').length, 3)
})

test('Play aborts safely and never echoes OAuth, receipt or upstream transport failures', async t => {
  const detail = {error: 'Provider ' + receipt.purchaseToken + ' fixture-only'}
  const calls = publisher(t, {status: 200, data: pendingAck}, {status: 503, data: detail},
    {status: 404, data: detail}, {status: 403, data: detail})
  const controller = new AbortController()
  controller.abort()
  const aborted = await POST(new Request(request(), {signal: controller.signal}))
  assert.ok(!aborted.ok)
  assert.equal(calls.length, 0)
  for (const status of [502, 422, 502, 502]) {
    const res = await POST(request())
    assert.equal(res.status, status)
    assert.deepEqual(await res.json(), {error: 'purchase-not-verified'})
  }
})
