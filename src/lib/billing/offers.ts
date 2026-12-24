import { z } from 'zod'
import { getExam, setNumbers } from '@/lib/exam'
import { skillHistory } from '@/lib/habits'
import { rules } from '@/lib/rules'
import type { Profile } from '@/lib/types'

export const periods = ['monthly', 'yearly'] as const
export type Period = typeof periods[number]
export type Lang = 'en' | 'zh'
export const priceSchema = z.object({amount:z.number().int().positive().max(99_999_999),currency:z.string().regex(/^[A-Z]{3}$/)})
export type Price = z.infer<typeof priceSchema>
export type Prices = Record<Period, Price>
export type Offers = {
  status: 'preview'|'free'|'pending'|'active'|'past_due'|'canceled'|'unavailable'
  prices?: Record<Period,string>
  webPrices?: Prices
  plan?: Period
  renews?: boolean
  canManage?: boolean
  expires?: number
  savings?: number
}

export const previewPrices: Prices = {
  monthly: {currency:'USD',amount:499}, yearly: {currency:'USD',amount:3999},
}

export function money({amount,currency}: Price) {
  return new Intl.NumberFormat('en-US',{style:'currency',currency,currencyDisplay:'code'}).format(amount/100)
}

export function formatOffers(prices: Prices) {
  const {monthly,yearly}=prices
  const annual = monthly.amount * 12
  const savings = monthly.currency===yearly.currency && annual > yearly.amount
    ? Math.floor(100 * (annual - yearly.amount) / annual) : 0
  return {prices:{monthly:money(monthly),yearly:money(yearly)}, savings}
}

export const preview: Offers = {status:'preview',...formatOffers(previewPrices)}
export const unavailable: Offers = {status:'unavailable'}
export type Billing = {
  channel: 'pages' | 'web' | 'play'
  load: () => Promise<Offers>
  buy?: (plan:Period, offers:Offers) => Promise<Offers | 'cancelled'>
  manage?: () => Promise<void>
}

export function active(offer: Offers, now = Date.now()) {
  return offer.status === 'active' && !!offer.plan && !!offer.expires && offer.expires > now
}

// Daily dates are local calendar dates, including across DST. Use only
// completed practice on this level. Never copy answers into billing data.
export function weeklyPlan(profile: Pick<Profile,'level'|'sessions'>, now: Date) {
  const {level,sessions}=profile
  const day = (now.getDay()+6)%7
  const start = new Date(now.getFullYear(),now.getMonth(),now.getDate()-day)
  const week = Math.floor(Date.UTC(start.getFullYear(),start.getMonth(),start.getDate())/604800000)
  const history = sessions.filter(s => s.level===level && Date.parse(s.date)<=now.getTime())
  const current = history.filter(s => Date.parse(s.date)>=start.getTime())
  const {next,rows} = skillHistory(level,history)
  const order = [next,...rows.filter(row=>row.id!==next.id).sort((a,b)=>b.unresolved-a.unresolved || a.last-b.last)]
  const picks = new Set<number>()
  const tasks = order.slice(0,3).map((row,index)=>{
    const sets = setNumbers(level)
    const rotated = [...sets.slice(week%sets.length), ...sets.slice(0,week%sets.length)]
    const set = rotated.find(n => !picks.has(n) && !history.some(s=>s.set===n && !s.drillId && !s.scenarioIds && (!s.part || s.part===row.part)))
      ?? rotated.find(n=>!picks.has(n)) ?? row.set
    picks.add(set)
    return {title:getExam(level,set).title, name:row.name, cue:row.cue, part:row.part, set,
      day:new Date(start.getFullYear(),start.getMonth(),start.getDate()+index*2),
      href:'/exam/'+rules[level].slug+'?mode=practice&part='+row.part+'&set='+set}
  })
  return {start,tasks, sessions:current.length,seconds:current.reduce((sum,s)=>sum+s.seconds,0),
    minutes:Math.round(current.reduce((sum,s)=>sum+s.seconds,0)/60)}
}
