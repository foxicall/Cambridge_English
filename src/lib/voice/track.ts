// Chromium can expose raw microphone frames independently of Web Audio.
// Some browsers only support processing video, or only inside a worker.
type AudioProcessor = new (options: { track: MediaStreamTrack }) => {
  readable: ReadableStream<AudioData>
}

export function readTrack(
  track: MediaStreamTrack,
  receive: (pcm: Float32Array, rate: number) => void,
  ended: () => void
): () => void {
  const { MediaStreamTrackProcessor: Processor } = globalThis as typeof globalThis & {
    MediaStreamTrackProcessor?: AudioProcessor
  }
  if (typeof Processor !== "function" || typeof globalThis.AudioData?.prototype.copyTo !== "function")
    throw Error("Direct microphone capture is unavailable.")

  const reader = new Processor({ track }).readable.getReader()
  let stopped = false

  function stop() {
    if (stopped) return
    stopped = true
    // Cancel this consumer only. The caller owns the track and its lifetime.
    void reader.cancel().catch(() => undefined)
  }

  async function read() {
    try {
      while (!stopped) {
        const { done, value } = await reader.read()
        if (done) break
        try {
          if (stopped) return
          const samples = new Float32Array(value.numberOfFrames)
          value.copyTo(samples, { format: "f32-planar", planeIndex: 0 })
          receive(samples, value.sampleRate)
        } finally {
          value.close()
        }
      }
    } catch {
      // A failed read or unsupported audio format also ends this capture path.
    } finally {
      const interrupted = !stopped
      stop()
      reader.releaseLock()
      if (interrupted) ended()
    }
  }

  void read()
  return stop
}
