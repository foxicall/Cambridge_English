import { z } from 'zod'
import {formatOffers, preview, priceSchema, periods, type Billing, type Offers} from './offers'

const status = z.object({
  enabled:z.boolean(), prices:z.object({monthly:priceSchema,yearly:priceSchema}).optional(),
  state:z.enum(['free','pending','active','past_due','canceled']), plan:z.enum(periods).optional(),
  access:z.boolean(), canManage:z.boolean(), renews:z.boolean().optional(), periodEnd:z.number().int().positive().optional(),
})
async function request(path:'status'|'checkout'|'portal', payload?:object) {
  const response = await fetch('/api/billing/web/'+path,{
    cache:'no-store', redirect:'error', credentials:'same-origin',signal:AbortSignal.timeout(20000),
    ...(payload && {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),
  })
  if (!response.ok) throw Error('billing-unavailable')
  return response.json()
}
export function redirectUrl(value:unknown, host:'checkout.stripe.com'|'billing.stripe.com') {
  const url = new URL(z.object({url:z.string()}).parse(value).url)
  if (url.origin!=='https://'+host || url.username || url.password) throw Error('billing-url')
  return url.href
}
export const webBilling: Billing = {
  channel:'web',
  async load():Promise<Offers> {
    const data = status.parse(await request('status'))
    if (!data.enabled && !data.canManage) return preview
    const {prices, plan, renews, canManage, periodEnd}=data
    if (data.access && (!periodEnd || !plan || periodEnd*1000<=Date.now())) throw Error('invalid-expiry')
    if (!data.access && data.state==='active') throw Error('unconfirmed')
    return {
      status:data.access ? 'active' : data.state,
      ...(prices && {...formatOffers(prices),webPrices:prices}),
      plan,renews,canManage,expires:periodEnd && periodEnd*1000,
    }
  },
  async buy(plan,offers) {
    if (!offers.webPrices || !['free','canceled'].includes(offers.status)) throw Error('unavailable')
    const payload = {plan,adult:true,...offers.webPrices[plan]}
    location.assign(redirectUrl(await request('checkout',payload),'checkout.stripe.com'))
    return {status:'pending'}
  },
  async manage() {
    location.assign(redirectUrl(await request('portal',{adult:true}),'billing.stripe.com'))
  },
}
