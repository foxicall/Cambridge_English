import { z } from 'zod'
import { endpoint, json, openAI } from '@/lib/server/http'

// Safari MediaRecorder may label the same AAC-in-MP4 recording mp4,
// m4a or x-m4a and append codec parameters. Give Whisper the right suffix
// without sending the user's local filename.
const formats = new Map([
  ['audio/webm', 'webm'], ['audio/ogg', 'ogg'], ['audio/mpeg', 'mp3'],
  ['audio/mp3', 'mp3'], ['audio/wav', 'wav'], ['audio/x-wav', 'wav'],
  ['audio/mp4', 'mp4'], ['audio/m4a', 'm4a'], ['audio/x-m4a', 'm4a'],
  ['audio/flac', 'flac'],
])

function extension(file: File) {
  return formats.get(file.type.split(';')[0].trim().toLowerCase())
}

const audio = z.strictObject({
  audio: z.file().min(64).max(8_000_000).refine(file => extension(file) !== undefined),
  vocabulary: z.string().max(400).optional(),
})

export const POST = endpoint(audio, async ({ audio, vocabulary }, signal) => {
  const form = new FormData()
  form.set('file', audio, 'answer.' + extension(audio))
  form.set('model', process.env.OPENAI_STT_MODEL || 'whisper-1')
  form.set('language', 'en')
  // Whisper treats this as a preceding passage. Give it topic vocabulary,
  // never the target sentence or a suggested answer it might echo.
  const topics = (vocabulary ?? '').split(',')
    .map(term => term.trim()).filter(term => /^[a-z][a-z0-9 '’–-]{0,39}$/i.test(term)).slice(0, 12)
  const terms = topics.length ? topics : ['picture', 'differences', 'hobbies', 'compare', 'opinion']
  form.set('prompt', 'Cambridge English speaking exam practice, British English. Topic words: ' + terms.join(', ') + '.')
  const response = await openAI('audio/transcriptions', form, signal)
  const result = z.object({ text: z.string().max(3000) }).parse(await response.json())
  if (!result.text.trim()) return json({ error: 'I couldn’t hear that. Can we try again?' }, 422)
  return json(result)
}, { multipart: true, maxBytes: 8_010_000 })
