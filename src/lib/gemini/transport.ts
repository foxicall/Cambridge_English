import { z } from 'zod'
import { withTimeout } from '@/lib/voice/network'
import { defaultScorer, scoringModels, type ScoringModel } from './models'

const root = 'https://generativelanguage.googleapis.com/v1beta/'
const output = z.object({
  candidates: z.array(z.object({
    finishReason: z.literal('STOP').optional(),
    content: z.object({
      parts: z.array(z.object({ text: z.string().optional(), thought: z.boolean().optional() })).min(1),
    }),
  })).min(1),
})

// Keep credentials in headers only. Never send a failed recording to a
// different model or expose Google's error body (it may contain input data).
export async function requestGemini(key: string, endpoint: 'interactions' | ScoringModel,
  body: object, signal: AbortSignal, testing = false): Promise<unknown> {
  if (!key.trim()) throw Error('no-key')
  if (endpoint !== 'interactions' && !scoringModels.includes(endpoint)) throw Error('unavailable-model')
  const url = root + (endpoint === 'interactions' ? endpoint : 'models/' + endpoint + ':generateContent')
  const options: RequestInit = {
    method: 'POST', headers: { 'x-goog-api-key': key.trim(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body), cache: 'no-store', credentials: 'omit', redirect: 'error',
    referrerPolicy: 'strict-origin', signal: withTimeout(signal, testing ? 20_000 : 55_000),
  }
  let response = await fetch(url, options)
  if (response.status === 503) {
    await new Promise(resolve => setTimeout(resolve, 1200))
    signal.throwIfAborted()
    response = await fetch(url, options)
  }
  if (response.status === 503) throw Error('busy')
  if (response.status === 429) throw Error('quota')
  if ([401, 403].includes(response.status)) throw Error('key-refused')
  if (response.status === 404) throw Error('unavailable-model')
  if (response.status === 400) {
    const detail = await response.json().catch(() => undefined)
    if (detail?.error?.details?.some?.((entry: {reason?: string}) => entry?.reason === 'API_KEY_INVALID'))
      throw Error('key-refused')
    throw Error('invalid-request')
  }
  if (!response.ok) throw Error('unavailable')
  return response.json()
}

function generatedText(value: unknown) {
  const result = output.safeParse(value)
  if (!result.success) throw Error('invalid-review')
  const text = result.data.candidates[0].content.parts.filter(p => !p.thought).map(p => p.text).join('')
  if (!text.trim()) throw Error('invalid-review')
  return text
}

export async function checkScoring(key: string, signal: AbortSignal, model: ScoringModel) {
  generatedText(await requestGemini(key, model, {
    contents: [{ role: 'user', parts: [{ text: 'Return only the word OK.' }] }],
    generationConfig: { maxOutputTokens: 512, thinkingConfig: { thinkingLevel: 'LOW' } },
  }, signal, true))
}

export async function generate(key: string, body: object, signal: AbortSignal,
  model: ScoringModel = defaultScorer): Promise<unknown> {
  const text = generatedText(await requestGemini(key, model, body, signal))
  try {
    return JSON.parse(text)
  } catch {
    throw Error('invalid-review')
  }
}
