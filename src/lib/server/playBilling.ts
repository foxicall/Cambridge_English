import { createPrivateKey } from 'node:crypto'
import { JWT } from 'google-auth-library'
import { z } from 'zod'
import { json } from './http'

export const playPackage = 'io.github.foxicall.speakup'
const purchases = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + playPackage + '/purchases'
const basePlan = {speakup_monthly: 'monthly', speakup_yearly: 'yearly'}
export const playReceipt = z.strictObject({
  productId: z.enum(['speakup_monthly', 'speakup_yearly']),
  purchaseToken: z.string().min(16).max(4096).regex(/^[A-Za-z0-9_.+=:-]+$/),
})

// Only the two standalone, auto-renewing products are supported. Deferred
// replacements or add-ons need their own ownership and expiry checks.
const subscription = z.object({
  subscriptionState: z.string(),
  acknowledgementState: z.enum(['ACKNOWLEDGEMENT_STATE_PENDING', 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED']),
  testPurchase: z.object({}).optional(),
  lineItems: z.tuple([z.object({
    productId: z.string(),
    expiryTime: z.iso.datetime({offset: true}),
    autoRenewingPlan: z.object({}),
    offerDetails: z.object({basePlanId: z.string()}),
  })]),
})

// A cancellation can leave paid time. Play extends the expiry during grace.
// Never infer entitlement from a future expiry alone (e.g. a paused plan).
const eligible = new Set([
  'SUBSCRIPTION_STATE_ACTIVE',
  'SUBSCRIPTION_STATE_IN_GRACE_PERIOD',
  'SUBSCRIPTION_STATE_CANCELED',
])

let credentials: JWT | undefined
function publisher() {
  const mode = process.env.PLAY_BILLING_MODE
  const email = process.env.PLAY_SERVICE_ACCOUNT_EMAIL?.trim()
  const key = process.env.PLAY_SERVICE_ACCOUNT_PRIVATE_KEY?.trim().replaceAll('\\n', '\n')
  if (!email || !key || (mode !== 'test' && mode !== 'live')) return
  // Reuse the short-lived OAuth access token, never the purchase result.
  if (credentials?.email !== email || credentials.key !== key) {
    // Do not offer a purchase when the operator supplied placeholders or
    // a damaged private key. Key rotation invalidates this in-memory client.
    if (!/^[a-z0-9.-]+@[a-z0-9.-]+\.gserviceaccount\.com$/i.test(email)) return
    try {
      if (createPrivateKey(key).asymmetricKeyType !== 'rsa') return
    } catch { return }
    credentials = new JWT({
      email, key, scopes: ['https://www.googleapis.com/auth/androidpublisher'],
      // Disable auth debug interceptors that would log the token in the URL.
      useAuthRequestParameters: false,
      transporterOptions: {timeout: 5_000, retry: false, redirect: 'error'},
    })
  }
  return {client: credentials, testOnly: mode === 'test'}
}

// Configuration probe for the native build. A purchase still requires a
// fresh Publisher lookup. This does not guarantee Play Console permissions.
export function playMode() {
  const config = publisher()
  return config && (config.testOnly ? 'test' : 'live')
}

export async function verifyPlayReceipt(receipt: z.infer<typeof playReceipt>, requestSignal: AbortSignal) {
  const config = publisher()
  if (!config) return json({error: 'disabled'}, 503)
  const {client, testOnly} = config
  const {productId} = receipt
  const token = encodeURIComponent(receipt.purchaseToken)
  const signal = AbortSignal.any([requestSignal, AbortSignal.timeout(10_000)])

  async function read() {
    signal.throwIfAborted()
    const result = await client.request<unknown>({
      url: purchases + '/subscriptionsv2/tokens/' + token,
      method: 'GET', cache: 'no-store', redirect: 'error', signal, retry: false,
      validateStatus: () => true,
    })
    signal.throwIfAborted()
    if ([400, 404, 410].includes(result.status)) return
    if (result.status !== 200) throw Error('publisher-unavailable')
    const purchase = subscription.parse(result.data)
    const item = purchase.lineItems[0]
    if (item.productId !== productId || item.offerDetails.basePlanId !== basePlan[productId]) return
    if (Boolean(purchase.testPurchase) !== testOnly) return
    return {
      expiresAt: new Date(item.expiryTime).toISOString(),
      eligible: eligible.has(purchase.subscriptionState),
      acknowledged: purchase.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED',
    }
  }

  let review = await read()
  if (!review) return json({error: 'invalid-purchase'}, 422)
  if (review.eligible && Date.parse(review.expiresAt) > Date.now() && !review.acknowledged) {
    const ack = await client.request<unknown>({
      url: purchases + '/subscriptions/' + productId + '/tokens/' + token + ':acknowledge',
      method: 'POST', data: {}, redirect: 'error', signal, retry: false,
      validateStatus: () => true,
    })
    // A simultaneous restore may already have acknowledged the same order.
    // Re-read the token on conflict. Never retry a write blindly.
    if (ack.status === 400 || ack.status === 409) {
      review = await read()
      if (!review?.acknowledged) return json({error: 'acknowledgement-failed'}, 502)
    } else if (ack.status !== 200 && ack.status !== 204) {
      return json({error: 'acknowledgement-failed'}, 502)
    }
  }
  signal.throwIfAborted()
  const active = review.eligible && Date.parse(review.expiresAt) > Date.now()
  return json({active, expiresAt: review.expiresAt})
}
