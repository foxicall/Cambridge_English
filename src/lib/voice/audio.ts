import { readTrack } from "./track"
import { readRecorder } from "./recorder"
import { withTimeout } from "./network"

// Capture the same microphone used by WebRTC, without persisting files or
// recording the examiner. Batching blocks keeps audio work off the UI thread.
const worklet = `
class Capture extends AudioWorkletProcessor {
  constructor() {
    super()
    this.samples = new Float32Array(1024)
    this.index = 0
  }
  process(inputs) {
    const channel = inputs[0]?.[0]
    if (channel) {
      for (const sample of channel) {
        this.samples[this.index++] = sample
        if (this.index === this.samples.length) {
          this.port.postMessage(this.samples, [this.samples.buffer])
          this.samples = new Float32Array(1024)
          this.index = 0
        }
      }
    }
    return true
  }
}
registerProcessor("practice-capture", Capture)`

export function rootMeanSquare(samples: Float32Array) {
  let energy = 0
  for (const sample of samples) energy += sample * sample
  return Math.sqrt(energy / samples.length)
}

export function abortError() {
  return new DOMException("Cancelled", "AbortError")
}

export function abortable<T>(pending: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    function cancel() { reject(abortError()) }
    if (signal.aborted) cancel()
    else signal.addEventListener("abort", cancel, { once: true })
    pending.then(resolve, reject).finally(() => signal.removeEventListener("abort", cancel))
  })
}

type Receive = (frame: Float32Array, rate: number) => void

// MediaStreamTrackProcessor delivers hardware-sized buffers. MediaRecorder
// delivers much larger chunks. Keep the level detector and WAV encoder on
// the same small, fixed-size frames used by the worklet.
function frameBuffer(receive: Receive): Receive {
  let frame = new Float32Array(1024)
  let count = 0
  return (samples, rate) => {
    if (!count && samples.length === frame.length) return receive(samples, rate)
    for (let i = 0; i < samples.length;) {
      const n = Math.min(frame.length - count, samples.length - i)
      frame.set(samples.subarray(i, i + n), count)
      count += n
      i += n
      if (count === frame.length) {
        receive(frame, rate)
        frame = new Float32Array(1024)
        count = 0
      }
    }
  }
}

function readWebAudio(
  context: AudioContext, input: MediaStream, legacy: boolean, deliver: Receive, ended: () => void
) {
  const source = context.createMediaStreamSource(input)
  const node = legacy
    ? context.createScriptProcessor(1024, 1, 1)
    : new AudioWorkletNode(context, "practice-capture")
  if ("port" in node) {
    node.port.onmessage = ({ data }: MessageEvent<Float32Array>) => deliver(data, context.sampleRate)
    node.onprocessorerror = ended
  } else {
    node.onaudioprocess = ({ inputBuffer }) => deliver(inputBuffer.getChannelData(0).slice(), context.sampleRate)
  }
  function cleanup() {
    if ("port" in node) {
      node.onprocessorerror = node.port.onmessage = null
      node.port.close()
    } else node.onaudioprocess = null
    node.disconnect()
    source.disconnect()
  }
  try {
    source.connect(node).connect(context.destination)
    return cleanup
  } catch (error) {
    cleanup()
    throw error
  }
}

export function permissionHelp() {
  if (/Android/i.test(navigator.userAgent)) {
    return "Allow microphone access in Chrome’s site settings. In Android, check Apps → Chrome → Permissions → Microphone and turn on Microphone access in Quick Settings. Reopen the app."
  }
  if (/iP(hone|ad|od)/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    return "Allow microphone access for this site in Safari’s Website Settings. Then reopen the app."
  }
  return "Allow microphone access in your browser’s site settings and your device’s privacy settings, then try again."
}

export async function microphone(signal: AbortSignal, receive: Receive, interrupted: () => void) {
  if (!window.isSecureContext)
    throw Error("Microphone access needs HTTPS. Open the secure https:// link in Chrome or Safari, or type your answers.")
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext)
    throw Error("This browser can’t open a microphone. Try the latest Chrome or Safari, or type your answers.")
  if (signal.aborted) throw abortError()
  // Start from the original tap. A permission sheet can suspend playback.
  const context = new AudioContext()
  let stream: MediaStream | undefined
  let track: MediaStreamTrack | undefined
  let stopReader: (() => void) | undefined
  let workletLoaded = false
  let watchdog: number | undefined
  let lastFrame = 0
  let ready = false
  let closed = false

  function resume() {
    if (context.state !== "running" && context.state !== "closed")
      void context.resume().catch(() => undefined)
  }
  function release() {
    if (track) track.onunmute = track.onended = null
    stopReader?.()
    stopReader = undefined
    stream?.getTracks().forEach(item => item.stop())
  }
  function close() {
    if (closed) return
    closed = true
    clearInterval(watchdog)
    release()
    if (context.state !== "closed") void context.close().catch(() => undefined)
    signal.removeEventListener("abort", close)
  }
  function lost() {
    if (closed) return
    close()
    interrupted()
  }

  async function attach(input: MediaStream, mic: MediaStreamTrack) {
    // Never rely on a running playback context for direct microphone input.
    // A track can stay live while Chrome's Web Audio graph is stalled.
    const readers = [
      { mode: "worklet", wait: 1200 },
      { mode: "track", wait: 950 },
      { mode: "legacy", wait: 950 },
      { mode: "recorder", wait: 2500 },
    ]
    for (const { mode, wait } of readers) {
      if (signal.aborted || mic.readyState === "ended") throw abortError()
      let active = true
      let cleanup: (() => void) | undefined
      let notify!: () => void
      let fail!: () => void
      const first = new Promise<void>((resolve, reject) => {
        notify = resolve
        fail = () => reject(abortError())
      })
      const deadline = withTimeout(signal, wait)
      const ended = () => {
        if (!active) return
        if (ready) lost()
        else fail()
      }
      const deliver = frameBuffer((samples, rate) => {
        if (!active || closed || !mic.enabled || mic.muted || mic.readyState !== "live") return
        lastFrame = performance.now()
        if (!ready) notify()
        receive(samples, rate)
      })
      stopReader = () => {
        active = false
        cleanup?.()
      }
      try {
        if (mode === "track") {
          cleanup = readTrack(mic, deliver, ended)
        } else if (mode === "recorder") {
          cleanup = readRecorder(input, deliver, ended)
        } else {
          resume()
          if (mode === "worklet" && !workletLoaded) {
            if (!context.audioWorklet || typeof AudioWorkletNode !== "function") continue
            const url = URL.createObjectURL(new Blob([worklet], { type: "text/javascript" }))
            try {
              await abortable(context.audioWorklet.addModule(url), deadline)
              workletLoaded = true
            } finally {
              URL.revokeObjectURL(url)
            }
            if (closed || deadline.aborted) throw abortError()
          }
          cleanup = readWebAudio(context, input, mode === "legacy", deliver, ended)
        }
        await abortable(first, deadline)
        if (closed || mic.readyState !== "live") throw abortError()
        ready = true
        mic.onended = lost
        // Stop a dead input instead of leaving a child on "Listening…" forever.
        watchdog = window.setInterval(() => {
          if (performance.now() - lastFrame > 4000) lost()
        }, 1000)
        return true
      } catch {
        // An unsupported reader or a stalled first frame falls through to the next one.
        if (signal.aborted) throw abortError()
      } finally {
        if (!ready) stopReader()
      }
    }
    return false
  }

  signal.addEventListener("abort", close, { once: true })
  try {
    resume()
    const preferred: MediaTrackConstraints = {
      sampleRate: { min: 16000, ideal: 48000 }, channelCount: 1,
      echoCancellation: true, noiseSuppression: true, autoGainControl: true,
    }
    // Reopen once with device defaults if none of the readers got frames.
    // An actual denial or silence never triggers another permission request.
    for (const audio of [preferred, true] as const) {
      if (signal.aborted) throw abortError()
      const request = navigator.mediaDevices.getUserMedia({ audio, video: false }).then(granted => {
        if (closed) granted.getTracks().forEach(item => item.stop())
        return granted
      })
      try {
        stream = await abortable(request, signal)
      } catch (error) {
        if (audio !== true && error instanceof DOMException && error.name === "OverconstrainedError") continue
        throw error
      }
      if (closed) throw abortError()
      track = stream.getAudioTracks()[0]
      if (!track || track.readyState === "ended") throw Error("Disconnected")
      track.onunmute = resume
      resume()
      if (await attach(stream, track)) return { stream, context, close }
      if (track.muted || !track.enabled || audio === true) break
      release()
      stream = track = undefined
    }
    throw Error("No audio frames")
  } catch (error) {
    const ended = stream && track?.readyState !== "live"
    const muted = track && (track.muted || !track.enabled)
    close()
    if (signal.aborted) throw abortError()
    if (error instanceof DOMException) {
      if (error.name === "NotAllowedError" || error.name === "SecurityError") throw Error(permissionHelp())
      if (error.name === "NotFoundError") throw Error("No microphone was found. Check your headset or use your device’s built-in microphone, then try again.")
      if (error.name === "NotReadableError") throw Error("The microphone is busy. Close other apps using it, disconnect Bluetooth headphones and try again.")
    }
    if (ended) throw Error("The microphone disconnected. Reconnect it and try again.")
    if (muted)
      throw Error("Your microphone is muted. On Android, turn on Microphone access in Quick Settings and allow the browser’s Microphone permission.")
    if (stream) throw Error("The microphone opened but sent no audio. Disconnect Bluetooth headphones, close other apps using the mic and try again in Chrome.")
    throw Error("We couldn’t start the microphone. Check it’s connected and free, or type your answers.")
  }
}

// Use the same 16 kHz mono PCM for playback, transcription and scoring.
const rate = 16000
const headerSize = 44
export const speechMargin = 0.3
function wave(data: Blob) {
  const header = new ArrayBuffer(headerSize)
  const view = new DataView(header)
  const ascii = (start: number, value: string) => {
    for (let i = 0; i < value.length; ++i) view.setUint8(start + i, value.charCodeAt(i))
  }
  ascii(0, "RIFF")
  view.setUint32(4, data.size + 36, true)
  ascii(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  ascii(36, "data")
  view.setUint32(40, data.size, true)
  return new Blob([header, data], { type: "audio/wav" })
}

// Inputs are the mono WAV takes returned by this engine. For pronunciation,
// sample across turns instead of letting one long answer use the entire budget.
export async function audioSample(takes: Blob[]) {
  const valid = takes.filter(take => take.type === "audio/wav" && take.size > headerSize)
  if (!valid.length) throw Error("There is no recording yet.")
  const bytes = 2 * Math.floor(90 * rate / valid.length - rate / 4)
  const pause = new Uint8Array(rate / 2)
  return wave(new Blob(valid.flatMap(take => [take.slice(headerSize, headerSize + bytes), pause])))
}

export function* splitTake(take: Blob) {
  const bytes = 2 * rate * 90
  for (let i = headerSize; i < take.size; i += bytes) yield wave(take.slice(i, i + bytes))
}

export class Take {
  private frames: Float32Array[] = []
  private sourceRate = rate
  private remaining = Infinity

  // VAD needs time to recognise speech in addition to the leading margin.
  constructor(private preRoll = 0.55) {}

  // Count real samples, including any buffered by a slow mobile decoder.
  // A second release must not restart this countdown.
  requestStop() { this.remaining = Math.min(this.remaining, speechMargin) }
  get readyToStop() { return this.remaining <= 0 }

  add(frame: Float32Array, sampleRate: number, rolling = false) {
    this.sourceRate = sampleRate
    this.frames.push(frame)
    this.remaining -= frame.length / sampleRate
    if (rolling && (this.frames.length - 1) * frame.length >= Math.round(sampleRate * this.preRoll))
      this.frames.shift()
  }

  finish(trimSeconds = 0, maxSeconds = Infinity) {
    const samples = this.frames.length * (this.frames[0]?.length ?? 0)
    const duration = Math.min(samples / this.sourceRate - trimSeconds, maxSeconds)
    const length = Math.max(0, Math.floor(duration * rate))
    const pcm = new ArrayBuffer(length * 2)
    const output = new DataView(pcm)
    // Average each source window, keeping the phase across frame boundaries.
    let i = 0
    for (let j = 0; j < length; ++j) {
      const end = Math.floor((j + 1) * this.sourceRate / rate)
      const begin = i
      let sum = 0
      if (end === begin) {
        const width = this.frames[0].length
        sum = this.frames[Math.floor(i / width)][i % width]
      }
      while (i < end) {
        const width = this.frames[0].length
        sum += this.frames[Math.floor(i / width)][i % width]
        ++i
      }
      const sample = Math.max(-1, Math.min(1, sum / Math.max(1, end - begin)))
      output.setInt16(j * 2, Math.round(sample * 32767), true)
    }
    this.frames = []
    this.remaining = Infinity
    return wave(new Blob([pcm]))
  }
}

export async function recordLocal(
  signal: AbortSignal,
  maxSeconds = 30,
  onStart?: () => void,
  onLevel?: (rms: number, frameSeconds: number) => void,
  finishSignal?: AbortSignal,
  onSamples?: (samples: Float32Array, sampleRate: number) => void,
) {
  const take = new Take()
  let elapsed = 0
  let disconnected = false
  let stop!: () => void
  const done = new Promise<void>(resolve => { stop = resolve })
  // Measure from the first real frames. Permission sheets and slow decoders
  // must not shorten the sample, and a stalled device cannot trap the user.
  const mic = await microphone(signal, (samples, sampleRate) => {
    if (elapsed >= maxSeconds || take.readyToStop) return
    const seconds = samples.length / sampleRate
    elapsed += seconds
    take.add(samples, sampleRate)
    // A caption client can transfer its buffer without detaching the WAV take.
    onSamples?.(samples.slice(), sampleRate)
    onLevel?.(rootMeanSquare(samples), seconds)
    if (elapsed >= maxSeconds || take.readyToStop) stop()
  }, () => {
    disconnected = true
    stop()
  })
  const timeout = window.setTimeout(() => stop(), (maxSeconds + 2) * 1000)
  // Only a deliberate stop gets a tail. Cancellation and pagehide close
  // the microphone immediately, even during those final few frames.
  const finish = () => take.requestStop()
  try {
    if (signal.aborted || finishSignal?.aborted) throw abortError()
    signal.addEventListener("abort", stop, { once: true })
    finishSignal?.addEventListener("abort", finish, { once: true })
    onStart?.()
    await done
    const recording = take.finish(0, maxSeconds)
    if (disconnected || recording.size <= headerSize) throw Error("Let’s try recording that again.")
    return recording
  } finally {
    signal.removeEventListener("abort", stop)
    finishSignal?.removeEventListener("abort", finish)
    clearTimeout(timeout)
    mic.close()
  }
}
