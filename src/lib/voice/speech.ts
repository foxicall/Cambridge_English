import { json, timedFetch, withTimeout } from "./network"
import { clip } from "./library"
import { abortable, abortError, rootMeanSquare } from "./audio"

type Options = {
  speed: number
  online: boolean
  partner: boolean
  signal: AbortSignal
  caption?: (text: string) => void
  context?: AudioContext
  level?: (rms: number) => void
}

const unavailable = "I can’t play this aloud. Check your sound or use the words on screen."

async function deviceSpeech(text: string, { speed, partner, signal, caption }: Options) {
  const synth = window.speechSynthesis
  if (!synth) throw Error(unavailable)
  if (!synth.getVoices().length) {
    await abortable(new Promise<void>(resolve => {
      const loaded = () => { synth.removeEventListener("voiceschanged", loaded); resolve() }
      synth.addEventListener("voiceschanged", loaded)
      window.setTimeout(loaded, 400)
    }), signal)
  }
  const english = synth.getVoices().filter(v => /^en\b/i.test(v.lang) && v.localService)
  const british = english.filter(v => /^en-GB$/i.test(v.lang))
  const voices = british.length ? british : english
  if (!voices.length) throw Error(unavailable)
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = "en-GB"
  utterance.voice = (partner ? voices[1] : undefined) ?? voices[0]
  utterance.rate = speed
  utterance.pitch = partner ? 1.08 : 1
  if (signal.aborted) throw abortError()
  await new Promise<void>((resolve, reject) => {
    let timeout = window.setTimeout(fail, 3000)
    function finish(error?: Error) {
      clearTimeout(timeout)
      signal.removeEventListener("abort", cancel)
      utterance.onend = utterance.onerror = utterance.onboundary = utterance.onstart = null
      if (error) reject(error)
      else resolve()
    }
    function cancel() { finish(abortError()); synth.cancel() }
    function fail() { finish(Error(unavailable)); synth.cancel() }
    signal.addEventListener("abort", cancel, { once: true })
    utterance.onend = () => { caption?.(text); finish() }
    utterance.onerror = fail
    utterance.onstart = () => {
      clearTimeout(timeout)
      timeout = window.setTimeout(fail, Math.max(12000, text.length * 190 / speed))
      caption?.(text)
    }
    utterance.onboundary = event => {
      if (event.name !== "word") return
      const start = event.charIndex
      const len = event.charLength || text.slice(start).match(/^\S+/)?.[0].length || 1
      caption?.(text.slice(0, start + len))
    }
    synth.speak(utterance)
  })
}

async function playClip(text: string, data: Blob, speed: number, options: Options) {
  const { context, signal, caption, level } = options
  if (!context || signal.aborted) throw Error(unavailable)
  if (context.state !== "running")
    await abortable(context.resume(), withTimeout(signal, 2500))
  const audio = await context.decodeAudioData(await data.arrayBuffer())
  if (signal.aborted) throw abortError()
  const source = context.createBufferSource()
  const analyser = context.createAnalyser()
  analyser.fftSize = 1024
  source.buffer = audio
  source.playbackRate.value = speed
  source.connect(analyser).connect(context.destination)
  const words = text.split(/\s+/)
  const samples = new Float32Array(analyser.fftSize)
  const start = context.currentTime
  let last = 0
  let animation = 0
  function update() {
    const elapsed = (analyser.context.currentTime - start) * speed
    const count = Math.floor(elapsed / audio.duration * words.length) + 1
    if (caption && count > last) {
      caption(words.slice(0, count).join(" "))
      last = count
    }
    if (level) {
      analyser.getFloatTimeDomainData(samples)
      level(rootMeanSquare(samples))
    }
    animation = requestAnimationFrame(update)
  }
  try {
    if (caption || level) update()
    const playing = new Promise<void>((resolve) => {
      source.onended = () => resolve()
      source.start()
    })
    const limit = withTimeout(signal, Math.ceil(audio.duration / speed * 1000) + 3000)
    await abortable(playing, limit)
    caption?.(text)
  } finally {
    cancelAnimationFrame(animation)
    source.stop()
    source.disconnect()
    analyser.disconnect()
  }
}

export async function playPrompt(text: string, options: Options) {
  const { speed, partner, signal } = options
  if (options.online) {
    try {
      const response = await timedFetch("/api/tts", json({ text, speed, partner }), signal, 8500)
      return await playClip(text, await response.blob(), 1, options)
    } catch {
      if (signal.aborted) throw abortError()
    }
  }
  try {
    const audio = await clip(text, signal)
    if (audio) return await playClip(text, audio, speed, options)
  } catch {
    if (signal.aborted) throw abortError()
  }
  return deviceSpeech(text, options)
}

let current: AbortController | undefined
export function stopSpeaking() {
  current?.abort()
  current = undefined
}

export async function speak(text: string, speed = 1, online = false, partner = false) {
  stopSpeaking()
  const playback = new AbortController()
  current = playback
  const context = window.AudioContext ? new AudioContext() : undefined
  try {
    void context?.resume().catch(() => undefined)
    await playPrompt(text, { speed, online, partner, context, signal: playback.signal })
  } catch {
    if (!playback.signal.aborted) throw Error(unavailable)
  } finally {
    if (current === playback) current = undefined
    void context?.close().catch(() => undefined)
  }
}
