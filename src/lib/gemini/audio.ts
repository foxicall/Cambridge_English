import { z } from 'zod'

export type GeminiAudio = { mimeType: string; data: string; index?: number }
const MAX_BYTES = 12_000_000
const types = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/m4a', 'audio/wav'] as const

function canonicalType(mime: string) {
  const type = mime.toLowerCase().split(';')[0].trim()
  if (type === 'audio/x-wav') return 'audio/wav'
  // Safari emits audio-only MPEG-4. Gemini documents the M4A MIME type.
  if (['audio/mp4','audio/x-m4a'].includes(type)) return 'audio/m4a'
  return type
}

function matchesHeader(data: string, type: string) {
  try {
    const header = atob(data.slice(0, 32))
    switch (type) {
      case 'audio/wav': return header.startsWith('RIFF') && header.slice(8,12) === 'WAVE'
      case 'audio/ogg': return header.startsWith('OggS')
      case 'audio/m4a': return header.slice(4,8) === 'ftyp'
      case 'audio/webm': return header.startsWith('\x1A\x45\xDF\xA3')
    }
  } catch { return false }
  return false
}

export const audioSchema = z.strictObject({
  mimeType: z.string().max(100).transform(canonicalType).pipe(z.enum(types)),
  data: z.string().min(88).max(MAX_BYTES / 3 * 4).base64(),
  index: z.number().int().min(0).max(49).optional(),
}).refine(clip => matchesHeader(clip.data, clip.mimeType))

// Avoid spreading the whole recording into a JS call on mobile browsers.
async function encode(blob: Blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  const parts: string[] = []
  for (let i = 0; i < bytes.length; i += 24_576)
    parts.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24_576))))
  return parts.join('')
}

// When the complete set exceeds the inline request budget, sample every
// recorded task. Keep clips separate, in answer order, with their own headers.
// The per-turn request has already assessed each complete take.
async function excerpt(blob: Blob, bytes: number) {
  const ctx = new OfflineAudioContext(1,1,16000)
  const buffer = await ctx.decodeAudioData(await blob.arrayBuffer())
  const rate = Math.max(12000, Math.min(16000, Math.floor((bytes - 44) / (2 * buffer.duration))))
  const length = Math.min(Math.floor((bytes - 44)/2), Math.floor(rate * buffer.duration))
  if (!Number.isFinite(length) || length < 1) throw Error('invalid-audio')
  const render = new OfflineAudioContext(1,length,rate)
  const source = render.createBufferSource()
  source.buffer = buffer
  source.connect(render.destination)
  source.start(0, Math.max(0,(buffer.duration - length/rate)/2))
  const samples = (await render.startRendering()).getChannelData(0)
  const data = new ArrayBuffer(44 + 2 * samples.length)
  const view = new DataView(data)
  const put = (pos:number, str:string) => new Uint8Array(data, pos, 4).set(new TextEncoder().encode(str))
  put(0,'RIFF')
  view.setUint32(4, data.byteLength-8,true)
  put(8,'WAVE')
  put(12,'fmt ')
  view.setUint32(16,16,true)
  view.setUint16(20,1,true)
  view.setUint16(22,1,true)
  view.setUint32(24,rate,true)
  view.setUint32(28,rate*2,true)
  view.setUint16(32,2,true)
  view.setUint16(34,16,true)
  put(36,'data')
  view.setUint32(40,samples.length*2,true)
  for (let i=0;i<samples.length;i++) view.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true)
  return new Blob([data],{type:'audio/wav'})
}

export async function prepareAudio(blobs:(Blob|undefined)[], server:boolean, signal:AbortSignal) {
  // Serverless platforms can reject a 4.5 MB request before our handler runs.
  // Reserve space for base64, metadata, prompts and transcripts.
  const budget = server ? 3_000_000 : MAX_BYTES
  const takes = blobs.flatMap((blob,index)=>blob ? [{blob,index}] : [])
  if (!takes.length) throw Error('invalid-audio')
  const result:GeminiAudio[] = []
  let remaining = budget
  // Short recordings give their leftover space to the longer turns.
  takes.sort((a,b)=>a.blob.size-b.blob.size)
  for(const [i,{blob,index}] of takes.entries()) {
    if (signal.aborted) throw signal.reason
    if (blob.size > MAX_BYTES) throw Error('too-large')
    const allowance = Math.floor(remaining / (takes.length-i))
    const source = blob.size <= allowance ? blob : await excerpt(blob,allowance).catch(()=>{ throw Error('invalid-audio') })
    const clip = audioSchema.safeParse({mimeType:source.type,data:await encode(source),index})
    if (!clip.success) throw Error('invalid-audio')
    result.push(clip.data)
    remaining -= source.size
  }
  return result.sort((a,b)=>a.index!-b.index!)
}
