import type { Answer, Evaluation, Level, Mode, TurnReview } from '@/lib/types'
import { localEvaluation, localTurn, safeForReview } from '@/lib/scoring/local'
import { evaluationSchema, turnReviewSchema } from '@/lib/scoring/schema'
import { withTimeout } from '@/lib/voice/network'
import { prepareAudio } from './audio'
import { messageFor } from './errors'
import { checkConnection } from './transport'

type Kind = 'local'|'server'|'browser'
export type EducatorScorer = {
  kind: Kind
  turn: (level:Level,mode:Mode,answer:Answer,blob:Blob|undefined,signal:AbortSignal)=>Promise<TurnReview>
  session: (level:Level,mode:Mode,answers:Answer[],blobs:(Blob|undefined)[],signal:AbortSignal)=>Promise<Evaluation>
}

async function post(path:string, data:object, signal:AbortSignal) {
  const response = await fetch('/api/'+path, {
    body:JSON.stringify({ ...data, adultProfessional:true }), method:'POST',
    headers:{'Content-Type':'application/json'}, cache:'no-store', redirect:'error',
    signal:withTimeout(signal,60_000),
  })
  const value = await response.json()
  if (!response.ok) throw Error(value.code ?? (response.status === 429 ? 'quota' : 'invalid-request'))
  return value
}

async function checked<T>(signal:AbortSignal, fn:()=>Promise<T>):Promise<T> {
  try {
    if (signal.aborted) throw signal.reason
    const result = await fn()
    if (signal.aborted) throw signal.reason
    return result
  } catch (error) {
    if (signal.aborted) throw signal.reason
    throw Error(messageFor(error))
  }
}

export function testAccess(key:string | undefined, signal:AbortSignal) {
  return checked(signal,async()=>{
    if (key === undefined) return (await post('educator/test',{},signal)).model as string
    return checkConnection(key,signal)
  })
}

export const keyStorage = 'speakup.educator.gemini.v1'

export function educatorScorer(kind:Kind): EducatorScorer {
  const server = kind === 'server'
  function key() {
    const secret = localStorage.getItem(keyStorage)?.trim()
    if (!secret) throw Error('no-key')
    return secret
  }
  return {
    kind,
    turn: (level,mode,answer,blob,signal) => checked(signal,async()=>{
      if (kind==='local') return localTurn(level,answer)
      if (answer.text.trim() && !safeForReview(answer.text)) throw Error('private')
      const [audio] = await prepareAudio([blob],server,signal)
      const response = server ? await post('evaluate-turn',{level,mode,answer,audio},signal) :
        await (await import('./assess')).geminiTurn(key(),level,mode,answer,audio,signal)
      const review = turnReviewSchema.parse(response)
      if (server && review.source==='local' && review.said===answer.text && review.turnId===answer.turnId) return review
      if (review.provider!=='gemini' || !review.pronunciation || review.turnId!==answer.turnId || !review.said)
        throw Error('invalid-review')
      return review
    }),
    session: (level,mode,answers,blobs,signal) => checked(signal,async()=>{
      if (kind==='local') return localEvaluation(level,answers)
      if (answers.some(a=>!safeForReview(a.text))) throw Error('private')
      const clips = await prepareAudio(blobs,server,signal)
      const response = server ? await post('evaluate',{level,mode,answers,clips},signal) :
        await (await import('./assess')).geminiSession(key(),level,mode,answers,clips,signal)
      const review = evaluationSchema.parse(response)
      if (server && review.source==='local') return review
      if (review.provider!=='gemini' || !review.pronunciation || review.turns.length!==answers.length ||
          review.turns.some((item,i)=>item.turnId!==answers[i].turnId)) throw Error('invalid-review')
      return review
    }),
  }
}
