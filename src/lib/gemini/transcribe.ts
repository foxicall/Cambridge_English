import { z } from 'zod'
import { safeForReview } from '@/lib/scoring/local'
import type { GeminiAudio } from './audio'
import { ConnectionFailure } from './errors'
import { sttModel, type ScoringModel } from './models'
import { checkScoring, requestGemini } from './transport'
import { scenarioVocabulary } from './vocabulary'

const offset = z.string().regex(/^\d+(?:\.\d{1,9})?s$/).transform(s => Number(s.slice(0, -1)))
const timestamp = z.object({
  text: z.string().min(1), start: z.number().nonnegative(), end: z.number().nonnegative(),
}).refine(w => w.end >= w.start)
const annotation = z.object({
  type: z.literal('word_info'), text: z.string(), start_offset: offset, end_offset: offset,
}).transform(a => ({text: a.text, start: a.start_offset, end: a.end_offset})).pipe(timestamp)
const completed = z.object({status: z.literal('completed'), model: z.literal(sttModel).optional()})
const result = completed.extend({
  steps: z.array(z.object({
    type: z.string(),
    content: z.array(z.object({
      type: z.string(), text: z.string().optional(), annotations: z.array(z.unknown()).optional(),
    })).optional(),
  })).optional(),
})
export const transcriptSchema = z.object({
  model: z.literal(sttModel), text: z.string().min(1).max(3000).refine(safeForReview),
  words: z.array(timestamp).max(3000),
})

export function transcriptionRequest({ mimeType, data }: GeminiAudio, vocabulary: string[]) {
  return {
    model: sttModel, store: false,
    input: [{ type: 'audio', mime_type: mimeType, data }],
    generation_config: {
      transcription_config: {
        language_codes: ['en-GB', 'en-US'],
        custom_vocabulary: vocabulary.slice(0, 1000),
        mode: { type: 'verbatim', timestamp_granularities: ['word'] },
      },
    },
  }
}

export function parseTranscript(data: unknown) {
  const response = result.safeParse(data)
  if (!response.success) throw Error('invalid-transcript')
  const parts = (response.data.steps ?? []).flatMap(s => s.type === 'model_output' ? s.content ?? [] : [])
    .filter(p => p.type === 'text')
  // Keep the model's punctuation, false starts and repeated words. The text
  // field is authoritative. Annotation indexes are UTF-8 byte offsets.
  const text = parts.map(p => p.text).join('').trim()
  if (!text) throw Error('insufficient-audio')
  if (!safeForReview(text)) throw Error('private')
  const words = parts.flatMap(p => p.annotations ?? []).flatMap(raw => {
    if (!z.object({ type: z.literal('word_info') }).safeParse(raw).success) return []
    const parsed = annotation.safeParse(raw)
    if (!parsed.success) throw Error('invalid-transcript')
    return [parsed.data]
  })
  const transcript = transcriptSchema.safeParse({model: sttModel, text, words})
  if (!transcript.success) throw Error('invalid-transcript')
  return transcript.data
}

export async function transcribeRecording(key: string, turnId: string, audio: GeminiAudio, signal: AbortSignal) {
  const request = transcriptionRequest(audio, scenarioVocabulary(turnId))
  return parseTranscript(await requestGemini(key, 'interactions', request, signal))
}

// Exercise the actual transcription endpoint with one second of digital silence.
// Nothing is read from the microphone, current task or previous session.
function silence() {
  const buffer = new ArrayBuffer(32044)
  const view = new DataView(buffer)
  const tag = (i: number, value: string) => new Uint8Array(buffer, i, value.length).set(new TextEncoder().encode(value))
  tag(0, 'RIFF')
  tag(8, 'WAVEfmt ')
  tag(36, 'data')
  for (const [i,n] of [[4,32036],[16,16],[24,16000],[28,32000],[40,32000]]) view.setUint32(i,n,true)
  for (const [i,n] of [[20,1],[22,1],[32,2],[34,16]]) view.setUint16(i,n,true)
  return { mimeType: 'audio/wav', data: btoa(String.fromCharCode(...new Uint8Array(buffer))) }
}

export async function checkConnection(key: string, signal: AbortSignal, model: ScoringModel) {
  const probe = transcriptionRequest(silence(), ['picture'])
  try {
    const response = await requestGemini(key, 'interactions', probe, signal, true)
    if (!completed.safeParse(response).success) throw Error('invalid-transcript')
  } catch (error) {
    throw new ConnectionFailure('transcription', error)
  }
  try {
    await checkScoring(key, signal, model)
  } catch (error) {
    throw new ConnectionFailure('scoring', error)
  }
  return {connected: true, sttModel, model}
}
