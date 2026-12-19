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

export async function microphone(
  signal: AbortSignal,
  receive: (frame: Float32Array, rate: number) => void,
  interrupted: () => void
) {
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext)
    throw Error("Use a secure page in an up-to-date browser, or type your answers.")
  if (signal.aborted) throw abortError()
  // Start the context from the original tap, before the permission dialogue.
  const context = new AudioContext()
  let stream: MediaStream | undefined
  let node: AudioWorkletNode | ScriptProcessorNode | undefined
  function close() {
    stream?.getTracks().forEach(track => track.stop())
    if (node && "port" in node) {
      node.onprocessorerror = null
      node.port.close()
    } else if (node) node.onaudioprocess = null
    node?.disconnect()
    if (context.state !== "closed") void context.close().catch(() => undefined)
    signal.removeEventListener("abort", close)
  }
  signal.addEventListener("abort", close, { once: true })
  try {
    const resumed = context.resume().catch(() => undefined)
    const request = navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: false,
    }).then(granted => {
      // A learner can leave while the browser's permission prompt is open.
      if (signal.aborted) granted.getTracks().forEach(track => track.stop())
      return granted
    })
    stream = await abortable(request, signal)
    if (signal.aborted) { close(); throw abortError() }
    const source = context.createMediaStreamSource(stream)
    const deadline = withTimeout(signal, 5000)
    await abortable(resumed, deadline)
    if (context.state !== "running") throw Error("Microphone interrupted.")
    if (context.audioWorklet && typeof AudioWorkletNode === "function") {
      const url = URL.createObjectURL(new Blob([worklet], { type: "text/javascript" }))
      try {
        await abortable(context.audioWorklet.addModule(url), deadline)
        node = new AudioWorkletNode(context, "practice-capture")
        node.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
          if (!signal.aborted) receive(data, context.sampleRate)
        }
        node.onprocessorerror = interrupted
      } catch {
        if (signal.aborted) throw abortError()
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    if (!node) {
      // Some older iPads have MediaRecorder but no AudioWorklet. Keep the
      // same Web Audio level, VAD and WAV path with the legacy callback.
      const legacy = context.createScriptProcessor(1024, 1, 1)
      legacy.onaudioprocess = ({ inputBuffer }) => {
        if (!signal.aborted) receive(inputBuffer.getChannelData(0).slice(), context.sampleRate)
      }
      node = legacy
    }
    stream.getAudioTracks()[0].onended = interrupted
    source.connect(node)
    // The processor writes no output samples. There is no mic monitoring.
    node.connect(context.destination)
    return { stream, context, close }
  } catch (error) {
    close()
    if (signal.aborted) throw abortError()
    if (error instanceof DOMException && error.name === "NotAllowedError")
      throw Error("Allow microphone access in your browser’s site settings, then try again. You can also type.")
    throw Error("We couldn’t start the microphone. Check it’s connected and free, or type your answers.")
  }
}

// Little-endian PCM is accepted by Whisper and plays on mobile Safari too.
const rate = 16000
const headerSize = 44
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

  add(frame: Float32Array, sampleRate: number, rolling = false) {
    this.sourceRate = sampleRate
    this.frames.push(frame)
    // Keep the onset intact while local or server VAD decides speech began.
    if (rolling && this.frames.length * frame.length > sampleRate * 0.55)
      this.frames.shift()
  }

  finish(trimSeconds = 0) {
    const samples = this.frames.length * (this.frames[0]?.length ?? 0)
    const length = Math.max(0, Math.floor((samples / this.sourceRate - trimSeconds) * rate))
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
    return wave(new Blob([pcm]))
  }
}

export async function recordLocal(signal: AbortSignal, maxSeconds = 30, onStart?: () => void) {
  const take = new Take()
  let disconnected = false
  let stop!: () => void
  const done = new Promise<void>(resolve => { stop = resolve })
  const mic = await microphone(signal, (samples, sampleRate) => take.add(samples, sampleRate), () => {
    disconnected = true
    stop()
  })
  const timeout = window.setTimeout(() => stop(), maxSeconds * 1000)
  try {
    if (signal.aborted) throw abortError()
    signal.addEventListener("abort", stop, { once: true })
    onStart?.()
    await done
    const recording = take.finish()
    if (disconnected || recording.size <= headerSize) throw Error("Let’s try recording that again.")
    return recording
  } finally {
    signal.removeEventListener("abort", stop)
    clearTimeout(timeout)
    mic.close()
  }
}
