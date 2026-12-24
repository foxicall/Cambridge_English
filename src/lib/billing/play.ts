import {z} from 'zod'
import {periods,unavailable,type Billing,type Offers,type Period} from './offers'

const playReply = z.object({
  id:z.string(),status:z.enum(['ready','cancelled','pending','active','inactive','unavailable','error','opened']),
  prices:z.object({monthly:z.string().min(1),yearly:z.string().min(1)}).optional(),
  plan:z.enum(periods).optional(),expiresAt:z.string().optional(),
})
type Reply = z.infer<typeof playReply>
type Native = {
  postMessage: (payload:string)=>void
  onmessage?: (event:MessageEvent<string>)=>void
}

async function call(action:'catalog'|'buy'|'restore'|'manage',plan?:Period) {
  const bridge=(window as Window & {SpeakUpPlay?: Native}).SpeakUpPlay
  if (!bridge) throw Error('no-play')
  const id = crypto.randomUUID()
  return new Promise<Reply>((resolve,reject)=>{
    const timer = window.setTimeout(()=>done(), action==='buy' ? 180000 : 30000)
    function done(data?:Reply) {
      window.clearTimeout(timer)
      if(bridge?.onmessage===listener) bridge.onmessage=undefined
      if (data) resolve(data)
      else reject(Error('play-unavailable'))
    }
    function listener(event:MessageEvent<string>) {
      try {
        const reply=playReply.parse(JSON.parse(event.data))
        if(reply.id===id) done(reply)
      } catch { done() }
    }
    bridge.onmessage=listener
    try { bridge.postMessage(JSON.stringify({id,action,plan})) } catch { done() }
  })
}

export function entitlement(response:Reply):Offers {
  if(response.status==='pending')return {status:'pending',canManage:true}
  const expires=Date.parse(response.expiresAt || '')
  if(response.status==='active' && response.plan && expires>Date.now())
    return {status:'active',plan:response.plan,expires,canManage:true}
  return unavailable
}

export const playBilling: Billing={
  channel:'play',
  async load() {
    const prior=await call('restore')
    if(prior.status!=='inactive')return entitlement(prior)
    const {prices,status}=await call('catalog')
    return prices && status==='ready' ? {status:'free',prices} : unavailable
  },
  async buy(plan,offers) {
    if(offers.status!=='free' || !offers.prices)throw Error('unavailable')
    const reply=await call('buy',plan)
    return reply.status==='cancelled' ? 'cancelled' : entitlement(reply)
  },
  async manage(){
    if ((await call('manage')).status!=='opened')throw Error('unavailable')
  },
}
