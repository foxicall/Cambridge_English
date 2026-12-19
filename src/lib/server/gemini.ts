import { selectScorer, sttModel } from '@/lib/gemini/models'
import { z } from 'zod'
import { levels, rules } from '@/lib/rules'
import { ConnectionFailure, errorCode } from '@/lib/gemini/errors'
import { json } from './http'

export const selectedLevel = z.string().transform(value => levels.find(id =>
  [id,rules[id].code,rules[id].name,rules[id].label].some(s => s.toLowerCase()===value.trim().toLowerCase())
)).pipe(z.enum(levels))

export function geminiKey() {
  return process.env.GEMINI_API_KEY?.trim()
}

export async function professionalReview(signal:AbortSignal, review:(key:string)=>Promise<unknown>) {
  const key = geminiKey()
  if (!key) return json({code:'no-key'},503)
  try {
    return json(await review(key))
  } catch (error) {
    signal.throwIfAborted()
    const code = errorCode(error)
    const status = code === 'insufficient-audio' ? 422 : code === 'quota' ? 429 :
      code === 'timeout' ? 504 : code === 'invalid-audio' || code === 'invalid-request' ? 400 : 502
    return json(error instanceof ConnectionFailure ? {code, stage: error.stage} : {code}, status)
  }
}

export function serverScorer() {
  return selectScorer(process.env.GEMINI_SCORING_MODEL?.trim())
}

export function validateTranscriber() {
  const model = process.env.GEMINI_STT_MODEL?.trim()
  if (model && model !== sttModel) throw Error('unavailable-model')
}
