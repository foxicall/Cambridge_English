import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import {
  BillingError, catalogue, checkout, configuration, current, free, portal, reconcile, review, type Guest,
} from './webBillingStripe'

type Operation = 'status' | 'checkout' | 'portal' | 'webhook'
type Config = NonNullable<ReturnType<typeof configuration>>
const name = '__Host-speakup-billing'
const guestSchema = z.strictObject({
  owner: z.string().regex(/^[a-f0-9]{48}$/), customer: z.string().regex(/^cus_[a-zA-Z0-9]+$/).optional(),
  expires: z.number().int().positive(),
})
const portalRequest = z.strictObject({adult: z.literal(true)})
const disabled = {enabled: false, ...free}

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status, headers: {'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'},
  })
}

function sign(payload: string, config: Config) {
  return createHmac('sha256', config.secret).update(config.origin + '|' + payload).digest()
}

function guestFrom(request: NextRequest, config: Config): Guest | undefined {
  const cookie = request.cookies.get(name)?.value
  if (!cookie || cookie.length > 1024) return
  const [payload, signature, extra] = cookie.split('.')
  if (!payload || !signature || extra !== undefined) return
  const bytes = Buffer.from(signature, 'base64url')
  const expected = sign(payload, config)
  if (bytes.length !== expected.length || !timingSafeEqual(bytes, expected)) return
  const guest = guestSchema.parse(JSON.parse(Buffer.from(payload, 'base64url').toString()))
  if (guest.expires <= Date.now()) return
  return {owner: guest.owner, customer: guest.customer}
}

function withGuest(response: NextResponse, config: Config, guest: Guest) {
  // Keep the unbound guest window well inside Stripe's idempotency lifetime.
  const maxAge = guest.customer ? 30 * 24 * 3600 : 1800
  const payload = Buffer.from(JSON.stringify({...guest, expires: Date.now() + maxAge * 1000})).toString('base64url')
  response.cookies.set(name, payload + '.' + sign(payload, config).toString('base64url'), {
    path: '/', httpOnly: true, sameSite: 'lax', secure: true, maxAge,
  })
  return response
}

function sameOrigin(request: NextRequest, config: Config) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('host') ?? new URL(request.url).host
  const site = request.headers.get('sec-fetch-site')
  return host === new URL(config.origin).host && (!site || site === 'same-origin') &&
    (origin === config.origin || (request.method === 'GET' && origin === null))
}

async function rawBody(request: Request, max: number) {
  const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  const reader = request.body?.getReader()
  if (type !== 'application/json' || !reader) throw new BillingError(400, 'A JSON request is required.')
  const large = new BillingError(413, 'The request is too large.')
  if (Number(request.headers.get('content-length')) > max) throw large
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const {done, value} = await reader.read()
    if (done) return Buffer.concat(chunks)
    size += value.byteLength
    if (size > max) {
      void reader.cancel()
      throw large
    }
    chunks.push(value)
  }
}

async function webhook(request: Request, config: Config) {
  const payload = await rawBody(request, 512_000)
  const signature = request.headers.get('stripe-signature')
  if (!signature) throw new BillingError(400, 'Missing signature.')
  let event
  try {
    event = config.stripe.webhooks.constructEvent(payload, signature, config.webhook, 300)
  } catch {
    throw new BillingError(400, 'Invalid signed event.')
  }
  if (event.livemode !== false || event.account || !/^evt_[a-zA-Z0-9]+$/.test(event.id))
    throw new BillingError(400, 'Unsupported event.')
  await reconcile(config, event)
  return reply({received: true})
}

export async function webBilling(request: NextRequest, operation: Operation) {
  try {
    const config = configuration()
    if (!config) return operation === 'status' ? reply(disabled) : reply({error: 'Checkout is not available.'}, 503)
    if (operation === 'webhook') return await webhook(request, config)
    if (!sameOrigin(request, config)) return reply({error: 'Please use the original plans page.'}, 403)
    const guest = guestFrom(request, config)
    if (operation === 'status') {
      const browser = guest ?? {owner: randomBytes(24).toString('hex')}
      const status = await current(config, browser)
      // A retired price must not strand existing customers without cancellation controls.
      const prices = await catalogue(config).catch(error => {
        if (!status.canManage) throw error
        return undefined
      })
      const response = reply({enabled: true, prices, ...status})
      return guest && !guest.customer ? response : withGuest(response, config, browser)
    }
    if (!guest) return reply({error: 'Reopen the plans page and allow cookies before continuing.'}, 401)
    const content = await rawBody(request, 1024)
    let data: unknown
    try {
      data = JSON.parse(content.toString())
    } catch {
      return reply({error: 'Invalid request.'}, 400)
    }
    if (operation === 'portal') {
      if (!portalRequest.safeParse(data).success) return reply({error: 'Adult confirmation is required.'}, 400)
      return reply(await portal(config, guest))
    }
    const input = review.safeParse(data)
    if (!input.success) return reply({error: 'Please review the plan and confirm as an adult.'}, 400)
    const {url, customer} = await checkout(config, guest, input.data)
    return withGuest(reply({url}), config, {...guest, customer})
  } catch (error) {
    if (error instanceof BillingError) return reply({error: error.message}, error.status)
    return reply({error: 'We could not confirm your billing details. Check your plan before trying again.'}, 502)
  }
}
