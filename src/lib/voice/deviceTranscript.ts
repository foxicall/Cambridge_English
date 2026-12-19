import type { Model } from 'vosk-browser'
import { abortable } from './audio'

// Take.finish() writes 16 kHz mono, 16-bit PCM WAV. Only the English model
// goes into IndexedDB. Recordings and results live for the current review.
const rate = 16000
const header = 44
const bytesPerSecond = rate * 2
function usable(take: Blob) {
  return take.type === 'audio/wav' && take.size > header && take.size % 2 === 0
}

async function* pcmChunks(take: Blob, signal: AbortSignal) {
  for (let position = header; position < take.size; position += bytesPerSecond) {
    signal.throwIfAborted()
    const buffer = await abortable(take.slice(position, position + bytesPerSecond).arrayBuffer(), signal)
    yield new Int16Array(buffer)
  }
}

// Apply one constant gain to the decoder input for very quiet phone recordings.
// In a local comparison with the bundled British speech clips, extra gain
// helped below −46 dBFS peak but increased recognition errors at −41 dBFS.
// Check the whole take for louder syllables before boosting it. Stop scanning
// typical recordings early, and never change the original playback or timing.
export async function recognitionGain(take: Blob, signal: AbortSignal) {
  let peak = 0
  for await (const samples of pcmChunks(take, signal)) {
    for (const sample of samples) {
      peak = Math.max(peak, Math.abs(sample))
      if (peak > 164) return 1 // above −46 dBFS
    }
  }
  return peak >= 30 ? 32 : 1 // below the voice detector's floor, leave silence alone
}

export async function deviceTranscript(take: Blob, cancel: AbortSignal, ready: () => void) {
  if (!usable(take)) throw Error('Missing recording')
  let transcript = ''
  await deviceTranscripts([take], cancel, (_, text) => { transcript = text }, ready)
  return transcript
}

// Load the pack once for an entire mock. Each completed take is returned
// immediately, even if the learner cancels during a later recording.
export async function deviceTranscripts(
  takes: Blob[], cancel: AbortSignal, onResult: (index: number, text: string) => void, ready: () => void,
): Promise<void> {
  cancel.throwIfAborted()
  if (!takes.length) return
  const controller = new AbortController()
  const { signal } = controller
  const stop = () => controller.abort()
  cancel.addEventListener('abort', stop, { once: true })
  let timeout = window.setTimeout(stop, 120_000)
  let model: Model | undefined
  try {
    const { Model } = await abortable(import('vosk-browser'), signal)
    signal.throwIfAborted()
    const root = document.querySelector('base')?.href ?? location.origin + '/'
    const pack = new URL('recognition/english-0.15.tar.gz', root)
    if (pack.origin !== location.origin) throw Error('Invalid speech pack')
    model = new Model(pack.href, -2)
    const worker = Reflect.get(model, 'worker')
    if (worker instanceof Worker) worker.addEventListener('error', stop)
    model.on('error', stop)
    const loaded = new Promise<void>(resolve => model?.on('load', () => resolve()))
    await abortable(loaded, signal)
    signal.throwIfAborted()
    if (!model.ready) throw Error('Speech pack unavailable')
    ready()
    for (const [index, take] of takes.entries()) {
      signal.throwIfAborted()
      // Give each answer its own deadline, including long turns on phones.
      clearTimeout(timeout)
      timeout = window.setTimeout(stop, Math.max(60_000, take.size / bytesPerSecond * 2000))
      const text = usable(take) ? await recognise(model, take, signal, stop) : ''
      signal.throwIfAborted()
      onResult(index, text)
    }
  } finally {
    clearTimeout(timeout)
    cancel.removeEventListener('abort', stop)
    // The public terminate() queues a message the worker cannot process
    // during a download or an interrupted initialization.
    const worker = model && Reflect.get(model, 'worker')
    if (worker instanceof Worker) worker.terminate()
    else model?.terminate()
  }
}

async function recognise(model: Model, take: Blob, signal: AbortSignal, stop: () => void) {
  // Reuse only the model. Each decoder has its own ID and speech history.
  const decoder = new model.KaldiRecognizer(rate)
  try {
    const words: string[] = []
    let acknowledge: () => void
    decoder.on('error', stop)
    decoder.on('partialresult', () => acknowledge())
    decoder.on('result', event => {
      if (event.event === 'result' && event.result.text) words.push(event.result.text)
      acknowledge()
    })
    function send(action: () => void) {
      signal.throwIfAborted()
      return abortable(new Promise<void>(resolve => {
        acknowledge = resolve
        action()
      }), signal)
    }
    // Keep only one second in flight. Each chunk yields a partial hypothesis
    // or a complete segment. Flush the final words before removing the decoder.
    const gain = await recognitionGain(take, signal)
    for await (const samples of pcmChunks(take, signal)) {
      const chunk = Float32Array.from(samples, value => value * gain / 32768)
      await send(() => decoder.acceptWaveformFloat(chunk, rate))
    }
    await send(() => decoder.retrieveFinalResult())
    return words.join(' ').trim()
  } finally {
    decoder.remove()
  }
}
