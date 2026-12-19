import { z } from 'zod'
import { findTurn } from '@/lib/exam'
import { withTimeout } from '@/lib/voice/network'
import { scenarioVocabulary } from './vocabulary'

const tokenURL = 'https://generativelanguage.googleapis.com/v1beta/auth_tokens'
const socketURL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained'
const token = z.object({ name: z.string().regex(/^auth_tokens\/\S+$/).max(16_384) })

function setup(turnId: string) {
  return {
    model: 'models/gemini-transcribe-live-1',
    generationConfig: { responseModalities: ['TEXT'] },
    inputAudioTranscription: {
      mode: 'VERBATIM', languageCodes: ['en-GB', 'en-US'], customVocabulary: scenarioVocabulary(turnId),
    },
  }
}

// Lock the entire setup to the approved task when issuing the token. Only
// this single-session credential can appear in a browser WebSocket URL.
export async function liveToken(key: string | undefined, turnId: string, signal: AbortSignal) {
  if (!findTurn(turnId) || signal.aborted) throw Error('invalid-request')
  const headers = new Headers({ 'Content-Type': 'application/json' })
  if (key !== undefined) {
    if (!key.trim()) throw Error('no-key')
    headers.set('x-goog-api-key', key.trim())
  }
  const response = await fetch(key === undefined ? '/api/educator/live' : tokenURL, {
    method: 'POST', headers, cache: 'no-store', redirect: 'error', referrerPolicy: 'strict-origin',
    credentials: key === undefined ? 'same-origin' : 'omit',
    signal: withTimeout(signal, 10_000),
    body: JSON.stringify(key === undefined ? { adultProfessional: true, turnId } : {
      uses: 1, bidiGenerateContentSetup: setup(turnId),
      expireTime: new Date(Date.now() + 10 * 60_000).toISOString(),
    }),
  })
  if (response.status === 429) throw Error('quota')
  if ([401, 403].includes(response.status)) throw Error('key-refused')
  if (!response.ok) throw Error('unavailable')
  return token.parse(await response.json())
}

// Accumulate weighted sample windows across microphone frames, including
// fractional windows at 44.1 kHz. Send 40 ms at a time as little-endian PCM.
function pcmStream(send: (data: string) => void) {
  const bytes = new Uint8Array(640 * 2)
  const view = new DataView(bytes.buffer)
  let offset = 0, weight = 0, sum = 0
  function flush() {
    if (offset) send(btoa(String.fromCharCode(...bytes.subarray(0, offset))))
    offset = 0
  }
  function push(samples: Float32Array, rate: number) {
    if (!Number.isFinite(rate) || rate < 8000) throw Error('invalid-audio')
    for (const sample of samples) {
      // One input sample covers 16000 units, one output sample covers rate.
      let remaining = 16000
      while (remaining > 0) {
        const span = Math.min(rate - weight, remaining)
        remaining -= span
        sum += sample * span
        weight += span
        if (weight >= rate) {
          view.setInt16(offset, Math.round(Math.max(-1, Math.min(1, sum / rate)) * 32767), true)
          offset += 2
          sum = weight = 0
          if (offset === bytes.length) flush()
        }
      }
    }
  }
  return { push, flush }
}

// Live captions are a temporary preview. A separate request transcribes the
// complete recording with word timestamps for assessment.
export function createCaptions(
  key: string | undefined, turnId: string, signal: AbortSignal,
  onText: (text: string) => void, onError: () => void,
) {
  const job = new AbortController()
  const queue: string[] = []
  let socket: WebSocket | undefined
  let ready = false, finished = false, closed = false
  let committed = ''
  let timer = setTimeout(fail, 12_000)

  function close() {
    if (closed) return
    closed = true
    clearTimeout(timer)
    signal.removeEventListener('abort', close)
    job.abort()
    queue.length = 0
    socket?.close(1000)
  }
  function fail() {
    if (closed) return
    close()
    onError()
  }
  function send(message: string) {
    if (closed) return
    if (!ready) {
      if (queue.length >= 320) return fail()
      queue.push(message)
    } else if (socket && socket.bufferedAmount < 512_000) {
      socket.send(message)
    } else fail()
  }
  const pcm = pcmStream(data => send(JSON.stringify({
    realtimeInput: { audio: { data, mimeType: 'audio/pcm;rate=16000' } },
  })))
  function drain() {
    clearTimeout(timer)
    timer = setTimeout(close, 1500)
  }
  function receive(event: MessageEvent<string | ArrayBuffer>) {
    if (closed) return
    try {
      const response = JSON.parse(typeof event.data === 'string' ? event.data : new TextDecoder().decode(event.data))
      if (response.error || response.goAway) return fail()
      if (response.setupComplete && !ready) {
        clearTimeout(timer)
        ready = true
        for (const message of queue.splice(0)) send(message)
        if (finished) drain()
      }
      const content = response.serverContent
      const final = content?.inputTranscription?.text
      const interim = content?.interimInputTranscription?.text
      if (typeof final === 'string') committed = (committed + ' ' + final).trim()
      if (typeof final === 'string' || typeof interim === 'string')
        onText((committed + ' ' + (interim ?? '')).trim())
    } catch { fail() }
  }

  if (signal.aborted) close()
  else {
    signal.addEventListener('abort', close, { once: true })
    void liveToken(key, turnId, job.signal).then(({ name }) => {
      if (closed) return
      const stream = socket = new WebSocket(socketURL + '?access_token=' + encodeURIComponent(name))
      stream.binaryType = 'arraybuffer'
      stream.onopen = () => {
        if (closed) return
        try { stream.send(JSON.stringify({ setup: setup(turnId) })) } catch { fail() }
      }
      stream.onmessage = receive
      stream.onerror = fail
      stream.onclose = event => finished && event.code === 1000 ? close() : fail()
    }).catch(fail)
  }
  return {
    push(samples: Float32Array, sampleRate: number) {
      if (closed || finished) return
      try { pcm.push(samples, sampleRate) } catch { fail() }
    },
    finish() {
      if (closed || finished) return
      finished = true
      try {
        pcm.flush()
        send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }))
        if (ready && !closed) drain()
      } catch { fail() }
    },
  }
}
