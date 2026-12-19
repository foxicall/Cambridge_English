import { z } from 'zod'
import '@/lib/server/registerScenarios'
import { findTurn } from '@/lib/exam'
import { prepareAudio } from '@/lib/gemini/audio'
import { transcribeRecording } from '@/lib/gemini/transcribe'
import { professionalReview, validateTranscriber } from '@/lib/server/gemini'
import { configured, endpoint, json, openAI } from '@/lib/server/http'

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

// The adult workspace is a separate API client. A configured Google key
// must never reroute a learner's existing OpenAI upload.
const professional = z.strictObject({
  adultProfessional: z.literal('true'),
  turnId: z.string().min(1).max(100).refine(id => !!findTurn(id)),
  audio: z.file().min(64).max(12_000_000).refine(file => extension(file) !== undefined),
})

export const POST = endpoint(z.union([professional, audio]), async (input, signal) => {
  if ('adultProfessional' in input) {
    return professionalReview(signal, async key => {
      validateTranscriber()
      // The transcription must cover the entire recording, never an excerpt.
      const [clip] = await prepareAudio([input.audio], false, signal)
      return transcribeRecording(key, input.turnId, clip, signal)
    })
  }
  if (!configured()) return json({error: 'Online speaking needs OPENAI_API_KEY on the server. You can still practise by typing.'}, 503)
  const { audio, vocabulary } = input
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
}, { requiresKey: false, multipart: true, maxBytes: 12_010_000 })
