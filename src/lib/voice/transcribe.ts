import { splitTake } from "./audio"
import { timedFetch } from "./network"

// Prefer Opus. Safari on iPad can usually encode AAC in an MP4 container.
export function recordingFormat(supports: (type: string) => boolean) {
  return ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find(supports)
}

// Keep a compressed take during a consenting online turn. A connection can
// drop mid-sentence, so waiting until the failure to start would lose words.
export class UploadRecording {
  private recorder?: MediaRecorder
  private chunks: Blob[] = []
  private settle?: (audio?: Blob) => void

  start(stream: MediaStream) {
    if (this.recorder || typeof MediaRecorder === "undefined") return
    try {
      const mimeType = recordingFormat(type => MediaRecorder.isTypeSupported(type))
      if (!mimeType) return
      const recorder = this.recorder = new MediaRecorder(stream, { mimeType })
      recorder.ondataavailable = event => {
        if (event.data.size) this.chunks.push(event.data)
      }
      recorder.onerror = () => this.cancel()
      recorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: mimeType.split(";")[0] })
        this.settle?.(blob.size >= 64 && blob.size <= 8_000_000 ? blob : undefined)
        this.cancel()
      }
      recorder.start()
    } catch {
      // The WAV take can still be sent and replayed on these devices.
      this.cancel()
    }
  }

  finish(): Promise<Blob | undefined> {
    if (!this.recorder) return Promise.resolve(undefined)
    return new Promise(resolve => {
      const timer = setTimeout(() => this.cancel(), 1800)
      this.settle = audio => { clearTimeout(timer); resolve(audio) }
      try { this.recorder?.stop() } catch { this.cancel() }
    })
  }

  cancel() {
    if (this.recorder) {
      this.recorder.ondataavailable = this.recorder.onstop = this.recorder.onerror = null
      try {
        if (this.recorder.state !== "inactive") this.recorder.stop()
      } catch { /* The microphone may already have disconnected. */ }
    }
    this.recorder = undefined
    this.chunks = []
    this.settle?.()
    this.settle = undefined
  }
}

export async function transcribe(take: Blob, words: string[], signal: AbortSignal) {
  const vocabulary = words.join(", ").replace(/[^a-zA-Z0-9 ,'’-]/g, " ").slice(0, 400)
  const transcript: string[] = []
  const wav = take.type === "audio/wav"
  const extension = wav ? "wav" : take.type === "audio/mp4" ? "mp4" : "webm"
  for (const chunk of wav ? splitTake(take) : [take]) {
    const body = new FormData()
    body.set("audio", chunk, "answer." + extension)
    if (vocabulary) body.set("vocabulary", vocabulary)
    const response = await timedFetch("/api/stt", { method: "POST", body }, signal, 20000)
    const { text } = await response.json()
    if (typeof text !== "string" || !text.trim()) throw Error("No speech detected.")
    transcript.push(text)
  }
  return transcript.join(" ")
}
