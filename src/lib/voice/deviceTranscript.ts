import { abortable } from './audio'

// Private recordings come from Take.finish(): 16 kHz mono, 16-bit PCM WAV.
// The recognizer runs in a worker. Only the English model goes into IndexedDB.
export async function deviceTranscript(take: Blob, cancel: AbortSignal, ready: () => void) {
  if (take.type !== 'audio/wav' || take.size <= 44) throw Error('Missing recording')
  const controller = new AbortController()
  const { signal } = controller
  const stop = () => controller.abort()
  if (cancel.aborted) stop()
  cancel.addEventListener('abort', stop, { once: true })
  const timeout = window.setTimeout(stop, 120_000)
  try {
    return await recognise(take, signal, ready, stop)
  } finally {
    clearTimeout(timeout)
    cancel.removeEventListener('abort', stop)
  }
}

async function recognise(take: Blob, signal: AbortSignal, ready: () => void, stop: () => void) {
  const { Model } = await abortable(import('vosk-browser'), signal)
  signal.throwIfAborted()
  const root = document.querySelector('base')?.href ?? location.origin + '/'
  const pack = new URL('recognition/english-0.15.tar.gz', root)
  if (pack.origin !== location.origin) throw Error('Invalid speech pack')
  const model = new Model(pack.href, -2)
  const worker = Reflect.get(model, 'worker')
  try {
    if (worker instanceof Worker) worker.addEventListener('error', stop)
    model.on('error', stop)
    await abortable(new Promise<void>((resolve, reject) => {
      model.on('load', () => model.ready ? resolve() : reject(Error('Speech pack unavailable')))
    }), signal)
    signal.throwIfAborted()
    ready()
    const rate = 16000
    const decoder = new model.KaldiRecognizer(rate)
    const words: string[] = []
    // Each chunk yields one partial hypothesis or one complete segment.
    // Wait for its acknowledgement before sending more. A final flush
    // returns the remaining speech, including a last word before the stop.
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
    const bytes = 2 * rate
    for (let position = 44; position < take.size; position += bytes) {
      const pcm = new Int16Array(await take.slice(position, position + bytes).arrayBuffer())
      const chunk = Float32Array.from(pcm, value => value / 32768)
      await send(() => decoder.acceptWaveformFloat(chunk, rate))
    }
    await send(() => decoder.retrieveFinalResult())
    return words.join(' ').trim()
  } finally {
    // The public terminate() posts to the recognizer, which cannot process
    // that message during a download or an interrupted initialization.
    if (worker instanceof Worker) worker.terminate()
    else model.terminate()
  }
}
