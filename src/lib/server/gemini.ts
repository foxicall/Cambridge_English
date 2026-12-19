import { z } from 'zod'
import { levels, rules } from '@/lib/rules'
import { errorCode } from '@/lib/gemini/errors'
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
    return json({code}, code==='insufficient-audio' ? 422 : code==='quota' ? 429 : 502)
  }
}
