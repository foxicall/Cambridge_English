import type { Answer, Evaluation, Level, Mode, TurnReview } from '@/lib/types'
import { localEvaluation, localTurn, safeForReview } from '@/lib/scoring/local'
import { evaluationSchema, turnReviewSchema } from '@/lib/scoring/schema'
import { withTimeout } from '@/lib/voice/network'
import { prepareAudio } from './audio'
import { ConnectionFailure, messageFor } from './errors'
import { checkConnection, transcribeRecording, transcriptSchema } from './transcribe'
import { defaultScorer, sttModel, type ScoringModel } from './models'
import { createCaptions } from './live'

type Kind = 'local'|'server'|'browser'
export type EducatorScorer = {
  kind: Kind
  model: ScoringModel
  withModel: (model: ScoringModel) => EducatorScorer
  captions?: (turnId: string, signal: AbortSignal, onText: (text: string) => void, onError: () => void) => ReturnType<typeof createCaptions>
  turn: (level:Level,mode:Mode,answer:Answer,blob:Blob|undefined,signal:AbortSignal,onTranscript?: (text: string) => void)=>Promise<TurnReview>
  session: (level:Level,mode:Mode,answers:Answer[],blobs:(Blob|undefined)[],signal:AbortSignal)=>Promise<Evaluation>
}

async function post(path:string, data:object, signal:AbortSignal) {
  const response = await fetch('/api/'+path, {
    body:JSON.stringify({ ...data, adultProfessional:true }), method:'POST',
    headers:{'Content-Type':'application/json'}, cache:'no-store', redirect:'error',
    signal:withTimeout(signal,60_000),
  })
  if (response.status === 413) throw Error('too-large')
  const value = await response.json()
  if (!response.ok && (value.stage === 'transcription' || value.stage === 'scoring'))
    throw new ConnectionFailure(value.stage, Error(value.code))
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

export function testAccess(key:string | undefined, signal:AbortSignal, scoringModel: ScoringModel) {
  return checked(signal,async()=>{
    const result = key === undefined ? await post('educator/test',{scoringModel},signal) :
      await checkConnection(key, signal, scoringModel)
    if (!result.connected || result.model !== scoringModel || result.sttModel !== sttModel)
      throw Error('invalid-review')
    return result.sttModel + ' and ' + result.model
  })
}

export const keyStorage = 'speakup.educator.gemini.v1'

async function serverTranscript(turnId: string, blob: Blob, signal: AbortSignal) {
  const form = new FormData()
  form.set('adultProfessional', 'true')
  form.set('turnId', turnId)
  form.set('audio', blob, 'speech')
  const response = await fetch('/api/stt', {
    body: form, method: 'POST', cache: 'no-store', redirect: 'error',
    signal: withTimeout(signal, 60_000),
  })
  if (response.status === 413) throw Error('too-large')
  const data = await response.json()
  if (!response.ok) throw Error(data.code ?? (response.status === 429 ? 'quota' : 'invalid-request'))
  return transcriptSchema.parse(data)
}

type TranscriptCache = WeakMap<Blob, {turnId: string; result: Awaited<ReturnType<typeof transcribeRecording>>}>

export function educatorScorer(kind:Kind, scoringModel: ScoringModel = defaultScorer, live = false,
  transcripts: TranscriptCache = new WeakMap()): EducatorScorer {
  const server = kind === 'server'
  function key() {
    const secret = localStorage.getItem(keyStorage)?.trim()
    if (!secret) throw Error('no-key')
    return secret
  }
  return {
    kind, model: scoringModel,
    // Keep the same private transcript cache when an adult explicitly
    // switches model. A grading retry should not bill for transcription again.
    withModel: model => educatorScorer(kind, model, live, transcripts),
    captions: kind !== 'local' && live ? (id,signal,onText,onError) =>
      createCaptions(server ? undefined : key(), id, signal, onText, onError) : undefined,
    turn: (level,mode,answer,blob,signal,onTranscript) => checked(signal,async()=>{
      if (kind==='local') return localTurn(level,answer)
      if (answer.text.trim() && !safeForReview(answer.text)) throw Error('private')
      if (!blob) throw Error('invalid-audio')
      const [audio] = await prepareAudio([blob], false, signal)
      // Live captions are provisional. Only a complete verbatim pass supplies
      // the evidence used by both the turn and the final report.
      const previous = transcripts.get(blob)
      const result = previous?.turnId === answer.turnId ? previous.result :
        server ? await serverTranscript(answer.turnId, blob, signal) :
          await transcribeRecording(key(), answer.turnId, audio, signal)
      signal.throwIfAborted()
      transcripts.set(blob, {turnId: answer.turnId, result})
      const { text, model, words } = result
      onTranscript?.(text)
      const spoken = { ...answer, text }
      const response = server ? await post('evaluate-turn',{level, mode, answer: spoken, audio, scoringModel}, signal) :
        await (await import('./assess')).geminiTurn(key(), level, mode, spoken, audio, signal, scoringModel)
      const review = turnReviewSchema.parse(response)
      if (review.provider !== 'gemini' || !review.pronunciation || review.scoringModel !== scoringModel ||
          review.turnId !== answer.turnId || review.said !== text) throw Error('invalid-review')
      return { ...review, transcription: { model, words } }
    }),
    session: (level,mode,answers,blobs,signal) => checked(signal,async()=>{
      if (kind==='local') return localEvaluation(level,answers)
      if (answers.some(a=>!safeForReview(a.text))) throw Error('private')
      const clips = await prepareAudio(blobs,server,signal)
      const response = server ? await post('evaluate',{level,mode,answers,clips,scoringModel},signal) :
        await (await import('./assess')).geminiSession(key(),level,mode,answers,clips,signal,scoringModel)
      const review = evaluationSchema.parse(response)
      if (review.scoringModel !== scoringModel || review.provider!=='gemini' || !review.pronunciation || review.turns.length!==answers.length ||
          review.turns.some((item,i)=>item.turnId!==answers[i].turnId)) throw Error('invalid-review')
      return review
    }),
  }
}
