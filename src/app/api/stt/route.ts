import { z } from 'zod'
import { endpoint, json, openAI } from '@/lib/server/http'

const audio = z.strictObject({
  audio: z.file().min(64).max(8_000_000)
    .refine(file => /^audio\/(webm|mp4|mpeg|mp3|wav|ogg|x-wav|x-m4a)(;|$)/i.test(file.type)),
})

export const POST = endpoint(audio, async ({ audio }, signal) => {
  const type = audio.type.split(';')[0].slice(6).toLowerCase()
  const extension = ({ mpeg: 'mp3', 'x-wav': 'wav', 'x-m4a': 'm4a' } as Record<string, string>)[type] ?? type
  const form = new FormData()
  form.set('file', audio, 'answer.' + extension)
  form.set('model', process.env.OPENAI_STT_MODEL || 'whisper-1')
  form.set('language', 'en')
  const response = await openAI('audio/transcriptions', form, signal)
  const result = z.object({ text: z.string().trim().max(3000) }).parse(await response.json())
  if (!result.text) return json({ error: 'I couldn’t hear that. Can we try again?' }, 422)
  return json(result)
}, { multipart: true, maxBytes: 8_010_000 })
