import { z } from 'zod'
import { withTimeout } from '@/lib/voice/network'

export const modelURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash'
const replacement = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite'
const output = z.object({
  candidates: z.array(z.object({
    finishReason: z.literal('STOP').optional(),
    content: z.object({
      parts: z.array(z.object({ text: z.string(), thought: z.boolean().optional() })).min(1),
    }),
  })).min(1),
})

// Never include the key in a URL, error, redirect, backup or diagnostic.
async function call(key:string, signal:AbortSignal, body:object, testing=false) {
  if (!key.trim()) throw Error('no-key')
  const options: RequestInit = {
    method:'POST', headers:{ 'x-goog-api-key':key.trim(), 'Content-Type':'application/json' },
    body: JSON.stringify(body), cache:'no-store', credentials:'omit', redirect:'error',
    referrerPolicy:'strict-origin', signal:withTimeout(signal,testing ? 18_000 : 55_000),
  }
  let url = modelURL
  let response = await fetch(url + ':generateContent', options)
  // Google can advertise 2.5 Flash in models.get but refuse generation
  // for newer projects. Retry only a missing model, never a billable success.
  if (response.status === 404) {
    url = replacement
    response = await fetch(url + ':generateContent', options)
  }
  if (response.status === 503) {
    await new Promise(resolve => setTimeout(resolve, 1200))
    response = await fetch(url + ':generateContent', options)
  }
  if (response.status === 429) throw Error('quota')
  if ([401,403].includes(response.status) || (testing && response.status === 400)) throw Error('key-refused')
  if (response.status === 404) throw Error('unavailable-model')
  if (!response.ok) throw Error('unavailable')
  const result = output.safeParse(await response.json())
  if (!result.success) throw Error('invalid-review')
  const text = result.data.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text).join('')
  return {text,model:url.slice(url.lastIndexOf('/')+1)}
}

export async function checkConnection(key:string,signal:AbortSignal) {
  const result = await call(key,signal,{
    contents: [{ role:'user',parts:[{text:'Return only the word OK.'}] }],
    generationConfig:{maxOutputTokens:256},
  },true)
  if (!result.text.trim()) throw Error('invalid-review')
  return result.model
}

export async function generate(key:string, body:object, signal:AbortSignal):Promise<unknown> {
  const {text} = await call(key,signal,body)
  try {
    return JSON.parse(text)
  } catch {
    throw Error('invalid-review')
  }
}
