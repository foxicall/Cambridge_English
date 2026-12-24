import Stripe from 'stripe'
import { z } from 'zod'

const plans = ['monthly', 'yearly'] as const
type Plan = typeof plans[number]
export const review = z.strictObject({
  adult: z.literal(true), plan: z.enum(plans),
  amount: z.number().int().positive(), currency: z.string().regex(/^[A-Z]{3}$/),
})
export const free = {state: 'free', access: false, canManage: false} as const
export type Guest = {owner: string, customer?: string}

export class BillingError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

export function configuration() {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  const webhook = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  const secret = process.env.BILLING_COOKIE_SECRET?.trim()
  const monthly = process.env.STRIPE_MONTHLY_PRICE_ID?.trim()
  const yearly = process.env.STRIPE_YEARLY_PRICE_ID?.trim()
  const origin = process.env.BILLING_WEB_ORIGIN?.trim().replace(/\/$/, '')
  // This release cannot accept live Stripe credentials.
  if (!key || !/^sk_test_[a-zA-Z0-9]+$/.test(key) || !webhook?.startsWith('whsec_') ||
      !secret || secret.length < 32 || !monthly || !yearly || monthly === yearly ||
      ![monthly, yearly].every(id => /^price_[a-zA-Z0-9]+$/.test(id)) ||
      !origin || !URL.canParse(origin)) return
  const site = new URL(origin)
  if (site.origin !== origin || !(site.protocol === 'https:' ||
      (site.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(site.hostname)))) return
  const stripe = new Stripe(key, {
    // Avoid framework fetch caches and provider redirects carrying the key.
    httpClient: Stripe.createFetchHttpClient((url, init) => fetch(url, {...init, cache: 'no-store', redirect: 'error'})),
    timeout: 8000, maxNetworkRetries: 1, telemetry: false,
  })
  return {stripe, webhook, secret, origin, price: {monthly, yearly}}
}

type Config = NonNullable<ReturnType<typeof configuration>>

function unavailable(): never {
  throw new BillingError(503, 'Billing is unavailable. Please try again later.')
}

export async function catalogue(config: Config) {
  async function cost(plan: Plan) {
    const price = await config.stripe.prices.retrieve(config.price[plan])
    const recurring = price.recurring
    const amount = price.unit_amount
    const currency = price.currency.toUpperCase()
    if (price.id !== config.price[plan] || price.livemode !== false || !price.active ||
        price.type !== 'recurring' || recurring?.interval !== (plan === 'monthly' ? 'month' : 'year') ||
        recurring.interval_count !== 1 || recurring.usage_type !== 'licensed' || recurring.trial_period_days ||
        price.billing_scheme !== 'per_unit' || price.custom_unit_amount || price.transform_quantity ||
        !amount || amount < 0 || amount > 99_999_999 || !Number.isSafeInteger(amount) || Number(price.unit_amount_decimal) !== amount ||
        !['USD', 'HKD', 'GBP', 'EUR', 'TWD', 'CAD', 'AUD', 'SGD'].includes(currency)) unavailable()
    return {amount, currency}
  }
  const [monthly, yearly] = await Promise.all(plans.map(cost))
  if (monthly.currency !== yearly.currency) unavailable()
  return {monthly, yearly}
}

async function ownedCustomer(config: Config, {owner, customer}: Guest) {
  const result = customer ? await config.stripe.customers.retrieve(customer) :
    await config.stripe.customers.create({metadata: {speakup_owner: owner}}, {idempotencyKey: 'speakup-create-' + owner})
  if (result.deleted || result.livemode !== false || result.metadata.speakup_owner !== owner ||
      (customer && result.id !== customer) || !/^cus_[a-zA-Z0-9]+$/.test(result.id)) unavailable()
  return result
}

// The browser and the webhook both use fresh Stripe data. A return URL,
// a Checkout completion event or a stored status flag can never grant access.
async function membership(config: Config, customer: Stripe.Customer) {
  const result = await config.stripe.subscriptions.list({
    customer: customer.id, status: 'all', limit: 100, expand: ['data.latest_invoice'],
  })
  if (result.has_more) unavailable()
  const existing = result.data.filter(sub => !['canceled', 'incomplete_expired'].includes(sub.status))
  if (!existing.length) return result.data.length ?
    {state: 'canceled', access: false, canManage: true} : free
  const sub = existing[0]
  const item = sub.items.data[0]
  const plan = plans.find(name => config.price[name] === item?.price.id)
  const valid = existing.length === 1 && sub.livemode === false && sub.customer === customer.id &&
    sub.metadata.speakup_owner === customer.metadata.speakup_owner && plan &&
    sub.items.data.length === 1 && !sub.items.has_more && item.quantity === 1 && item.price.livemode === false
  if (!valid) return {state: 'pending', access: false, canManage: true}
  const invoice = sub.latest_invoice
  const periodEnd = Math.min(item.current_period_end, sub.cancel_at ?? Infinity)
  const paid = invoice && typeof invoice !== 'string' && invoice.livemode === false &&
    invoice.customer === customer.id && invoice.status === 'paid' && invoice.amount_paid > 0
  const access = Boolean(sub.status === 'active' && !sub.pause_collection && paid && periodEnd > Date.now() / 1000)
  const overdue = ['past_due', 'unpaid', 'paused'].includes(sub.status) || sub.pause_collection
  return {
    state: access ? 'active' : overdue ? 'past_due' : 'pending',
    access, canManage: true, plan, periodEnd, renews: !sub.cancel_at_period_end && !sub.cancel_at,
  }
}

export async function current(config: Config, guest: Guest) {
  if (!guest.customer) return free
  return membership(config, await ownedCustomer(config, guest))
}

function safeDestination(value: string | null, host: 'checkout' | 'billing') {
  if (!value || !value.startsWith('https://' + host + '.stripe.com/')) unavailable()
  return {url: value}
}

export async function portal(config: Config, guest: Guest) {
  if (!guest.customer || !(await current(config, guest)).canManage)
    throw new BillingError(409, 'No subscription is linked to this browser.')
  const session = await config.stripe.billingPortal.sessions.create({
    customer: guest.customer, return_url: config.origin + '/plans?checkout=managed',
  })
  if (session.livemode !== false || session.customer !== guest.customer) unavailable()
  return safeDestination(session.url, 'billing')
}

export async function checkout(config: Config, guest: Guest, input: z.infer<typeof review>) {
  const {plan} = input
  const price = (await catalogue(config))[plan]
  if (input.amount !== price.amount || input.currency !== price.currency)
    throw new BillingError(409, 'Prices have changed. Reload the plans before continuing.')

  const customer = await ownedCustomer(config, guest)
  const sessions = config.stripe.checkout.sessions
  const prior = await sessions.list({customer: customer.id, limit: 1})
  const last = prior.data[0]
  const active = await membership(config, customer)
  if (!['free', 'canceled'].includes(active.state) || (last?.status === 'complete' && active.state === 'free'))
    throw new BillingError(409, 'An existing subscription needs your attention. Refresh your plan before paying again.')

  const priceId = config.price[plan]
  const metadata = {speakup_owner: guest.owner, speakup_price: priceId}
  const success = config.origin + '/plans?checkout=success'
  const cancel = config.origin + '/plans?checkout=cancelled'
  const response = (session: Stripe.Checkout.Session) => {
    if (session.livemode !== false || session.customer !== customer.id || session.mode !== 'subscription' ||
        session.status !== 'open' || session.metadata?.speakup_owner !== guest.owner ||
        session.metadata?.speakup_price !== priceId || session.amount_total !== price.amount ||
        session.currency?.toUpperCase() !== price.currency || session.success_url !== success ||
        session.cancel_url !== cancel) unavailable()
    return {...safeDestination(session.url, 'checkout'), customer: customer.id}
  }
  if (last?.status === 'open') {
    if (last.metadata?.speakup_owner !== guest.owner || last.customer !== customer.id) unavailable()
    if (last.metadata.speakup_price === priceId) return response(last)
    // A changed plan invalidates the previous unpaid link. Stripe rejects
    // expiration if the old session has since been paid.
    const expired = await sessions.expire(last.id)
    if (expired.status !== 'expired') unavailable()
  }
  // All retries based on the same observed history share a key, even across
  // plan changes or concurrent server instances. Stripe rejects conflicting parameters.
  const session = await sessions.create({
    mode: 'subscription', ui_mode: 'hosted_page', customer: customer.id,
    line_items: [{price: priceId, quantity: 1}], metadata, subscription_data: {metadata},
    // Stripe-hosted card collection includes Google Pay on eligible devices.
    allowed_payment_method_types: ['card'], adaptive_pricing: {enabled: false},
    success_url: success, cancel_url: cancel,
  }, {idempotencyKey: 'speakup-checkout-' + guest.owner + '-' + (last?.id ?? 'first')})
  return response(session)
}

// Keep a support-facing summary inside the merchant's test account. Never
// persist event payloads. Delayed events re-read the current subscription.
export async function reconcile(config: Config, event: Stripe.Event) {
  switch (event.type) {
    case 'checkout.session.completed':
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.paused':
    case 'customer.subscription.resumed':
    case 'customer.subscription.deleted':
    case 'invoice.paid':
    case 'invoice.payment_failed':
      break
    default:
      return
  }
  const id = event.data.object.customer
  if (typeof id !== 'string' || !/^cus_[a-zA-Z0-9]+$/.test(id)) return
  const customer = await config.stripe.customers.retrieve(id)
  if (customer.deleted || customer.livemode !== false || customer.id !== id ||
      !/^[a-f0-9]{48}$/.test(customer.metadata.speakup_owner ?? '')) return
  const {state} = await membership(config, customer)
  if (customer.metadata.speakup_state !== state)
    await config.stripe.customers.update(id, {metadata: {speakup_state: state}},
      {idempotencyKey: 'speakup-sync-' + event.id + '-' + state})
}
