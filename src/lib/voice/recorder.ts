const candidates = ["audio/webm;codecs=opus", "audio/mp4", "audio/wav", "audio/webm"]

export function recordingFormat(supports: (type: string) => boolean) {
  return candidates.find(supports)
}

// Some phones advertise a codec but reject it in the constructor or on
// start. Fall through the supported formats, then let the browser choose.
export function startRecorder(stream: MediaStream, start: (recorder: MediaRecorder) => void) {
  for (const mimeType of [...candidates, undefined]) {
    let recorder: MediaRecorder | undefined
    try {
      if (mimeType && !MediaRecorder.isTypeSupported?.(mimeType)) continue
      recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
      start(recorder)
      return recorder
    } catch {
      if (recorder) {
        recorder.ondataavailable = recorder.onerror = recorder.onstop = null
        if (recorder.state !== "inactive") {
          try { recorder.stop() } catch { /* A rejected encoder may already have stopped. */ }
        }
      }
    }
  }
  throw Error("This browser couldn’t start its audio recorder.")
}

// Last resort for phones where neither Web Audio nor direct audio frames
// are available. Decode the browser's own microphone recording locally.
// There is no network request or persistent storage on this path.
export function readRecorder(
  stream: MediaStream,
  receive: (samples: Float32Array, rate: number) => void,
  ended: () => void
) {
  const decoder = new OfflineAudioContext(1, 1, 16000)
  let stopped = false
  let timer: number
  let pending = Promise.resolve()

  function stop() {
    if (stopped) return
    stopped = true
    clearTimeout(timer)
    recorder.ondataavailable = recorder.onerror = recorder.onstop = null
    if (recorder.state !== "inactive") recorder.stop()
  }

  function failed() {
    if (stopped) return
    stop()
    ended()
  }

  function start(recorder: MediaRecorder) {
    const webm = recorder.mimeType.startsWith("audio/webm")
    // WebM chunks share their first chunk's header. Decode a short rolling
    // window, forwarding only new samples. Rotate to bound memory and CPU.
    // MP4 typically needs a finished file, so use shorter complete clips.
    const parts: Blob[] = []
    let sent = 0
    let busy = false
    const decode = (final: boolean) => {
      // Skip intermediate snapshots if the phone is still decoding. The
      // next snapshot includes these bytes, and the final one is mandatory.
      if (busy && !final) return
      busy = true
      const blob = new Blob(parts, { type: recorder.mimeType })
      pending = pending.then(async () => {
        if (stopped) return
        const audio = await decoder.decodeAudioData(await blob.arrayBuffer())
        if (stopped || audio.length <= sent) return
        receive(audio.getChannelData(0).subarray(sent), audio.sampleRate)
        sent = audio.length
      }).catch(() => {
        // A browser may need the final packet before decoding the file.
        if (final) failed()
      }).finally(() => { busy = false })
    }
    recorder.ondataavailable = event => {
      if (!event.data.size) return
      parts.push(event.data)
      if (webm && recorder.state === "recording") decode(false)
    }
    recorder.onerror = failed
    recorder.onstop = () => {
      clearTimeout(timer)
      if (stopped) return
      decode(true)
      try { start(recorder) } catch { failed() }
    }
    if (webm) recorder.start(120)
    else recorder.start()
    timer = window.setTimeout(() => {
      if (recorder.state === "recording") recorder.stop()
    }, webm ? 1800 : 320)
  }
  const recorder = startRecorder(stream, start)
  return stop
}
