import { abortable, abortError, microphone, rootMeanSquare, speechMargin, Take } from "./audio"
import { displayLevel, SpeechLevel } from "./levels"
import { playPrompt } from "./speech"
import { BrowserRecognition, supportsBrowserSpeech, supportsLocalPhrases } from "./recognition"
import { transcribe, UploadRecording } from "./transcribe"
import { Realtime, silenceMs } from "./realtime"

export { supportsBrowserSpeech } from "./recognition"
export { audioSample, recordLocal } from "./audio"
export { speak, stopSpeaking } from "./speech"

export type VoiceProvider = "realtime" | "http" | "browser" | "local"
export type VoiceStatus = "idle" | "speaking" | "listening" | "recording" | "thinking"
type Mode = "vad" | "ptt"
type VoiceEvents = {
  onProvider?: (provider: VoiceProvider) => void
  onLevel: (level: number) => void
  onStatus: (status: VoiceStatus) => void
  onCaption: (text: string, who: "child" | "examiner") => void
  onAnswer: (text: string, blob: Blob, seconds: number) => void
  onFallback: (message: string) => void
  onError: (message: string) => void
}

export class VoiceEngine {
  private lifetime = new AbortController()
  private turn = new AbortController()
  private playback?: AbortController
  private mic?: Awaited<ReturnType<typeof microphone>>
  private rtc?: Realtime
  private mode: Mode = "vad"
  private state: VoiceStatus = "idle"
  private speed = 1
  private online = false
  private armed = false
  private manualFinish = false
  private browserSpeech = false
  private localPhrases = false
  private recognition?: BrowserRecognition
  private upload = new UploadRecording()
  private words: string[] = []
  private take = new Take()
  private level = new SpeechLevel()

  constructor(private events: VoiceEvents) {}

  // In a solo long turn a speaker may need a longer pause. Local and
  // HTTP capture can wait for an explicit stop without changing PTT.
  waitForDone(enabled: boolean) {
    this.manualFinish = enabled
  }

  private status(status: VoiceStatus) {
    this.state = status
    this.events.onStatus(status)
  }

  async check() {
    this.pause()
    this.lifetime = new AbortController()
    const { signal } = this.lifetime
    const level = new SpeechLevel()
    let finish: () => void
    let interrupted = false
    let successTimer: number | undefined
    let earliestFinish = Infinity
    const done = new Promise<void>(resolve => { finish = resolve })
    // No upload or recognition during a check. Wait for permission and
    // real audio frames before showing the speaking cue or starting the clock.
    const mic = await microphone(signal, (frame, rate) => {
      const rms = rootMeanSquare(frame)
      level.add(rms, frame.length / rate)
      this.events.onLevel(displayLevel(rms))
      // Keep the response visible even if speech starts late in the check.
      if (level.heard && successTimer === undefined && Number.isFinite(earliestFinish))
        successTimer = window.setTimeout(finish, Math.max(600, earliestFinish - performance.now()))
    }, () => {
      interrupted = true
      finish()
    })
    this.status("listening")
    earliestFinish = performance.now() + 1500
    const deadline = window.setTimeout(() => finish(), 8000)
    try {
      await abortable(done, signal)
      if (interrupted) throw Error("Your microphone disconnected. Reconnect it and try again.")
      if (!level.hasSignal) {
        const advice = /Android/i.test(navigator.userAgent)
          ? "Turn on Microphone access in Android Quick Settings and check Chrome’s microphone permission."
          : "Check your device’s microphone settings or disconnect your headset."
        throw Error("No sound reached the microphone. " + advice + " Then try again.")
      }
      if (!level.heard) {
        throw Error("The sound was very quiet. Move a little closer and try again when the bar appears.")
      }
    } finally {
      clearTimeout(successTimer)
      clearTimeout(deadline)
      mic.close()
      if (!signal.aborted) {
        this.events.onLevel(0)
        this.status("idle")
      }
    }
  }

  async connect(mode: Mode, speed: number, online = false, browserSpeech = false) {
    this.pause()
    this.mode = mode
    this.speed = speed
    this.online = online
    this.lifetime = new AbortController()
    const { signal } = this.lifetime
    this.browserSpeech = !online && browserSpeech && supportsBrowserSpeech()
    this.localPhrases = false
    if (this.browserSpeech) void supportsLocalPhrases().then(supported => {
      if (!signal.aborted) this.localPhrases = supported
    })
    const mic = await microphone(signal, (frame, rate) => this.frame(frame, rate), () => {
      if (!signal.aborted) {
        this.pause()
        this.events.onError("The microphone disconnected. You can carry on by typing.")
      }
    })
    if (signal.aborted) { mic.close(); throw abortError() }
    this.mic = mic
    if (!online) {
      this.events.onProvider?.(this.browserSpeech ? "browser" : "local")
      if (browserSpeech && !this.browserSpeech)
        this.events.onFallback("Browser speech recognition is unavailable. Listen back or type instead.")
      return
    }
    try {
      const rtc = new Realtime(mic.stream, mic.context, mode, {
        start: () => this.startRecording(),
        stop: () => void this.submit(true),
        child: text => this.events.onCaption(text, "child"),
        disconnected: () => this.fallback(),
      })
      this.rtc = rtc
      await rtc.open(speed, signal)
      if (this.rtc === rtc && !signal.aborted) this.events.onProvider?.("realtime")
    } catch {
      if (signal.aborted) throw abortError()
      this.fallback()
    }
  }

  private fallback() {
    this.rtc?.close()
    this.rtc = undefined
    this.events.onProvider?.("http")
    this.events.onFallback("Live speech is unavailable. I’ll show your words after each turn.")
  }

  private capture() {
    if (!this.mic || !this.armed) return
    if (this.online) this.upload.start(this.mic.stream)
    if (!this.browserSpeech || this.recognition) return
    this.recognition = new BrowserRecognition({
      started: () => this.startRecording(),
      caption: text => this.events.onCaption(text, "child"),
      fallback: message => {
        this.browserSpeech = false
        this.events.onProvider?.("local")
        this.events.onFallback(message)
      },
    })
    this.recognition.start(this.localPhrases ? this.words : undefined)
  }

  // Keep a rolling local onset buffer for VAD. During WebRTC playback
  // only server VAD initiates a barge-in, avoiding false starts from echo.
  private frame(frame: Float32Array, rate: number) {
    const rms = rootMeanSquare(frame)
    const duration = frame.length / rate
    if (this.state === "speaking") {
      if (this.rtc) this.events.onLevel(displayLevel(this.rtc.level()))
      if (this.armed && this.rtc && this.mode === "vad") this.take.add(frame, rate, true)
      return
    }
    if (!this.armed) return
    this.events.onLevel(displayLevel(rms))
    // Keep just the onset while waiting for the button. Audio from before
    // the press cannot by itself trigger speech detection or submission.
    this.take.add(frame, rate, this.state !== "recording")
    if (this.mode === "ptt" && this.state !== "recording") return
    this.level.add(rms, duration)
    if (this.take.readyToStop) {
      void this.submit(false)
      return
    }
    if (this.mode === "ptt") return
    if (this.state === "listening" && this.level.heard) this.startRecording()
    if (this.state !== "recording") return
    // Server VAD normally commits first. If it never arrives (loss of
    // connectivity), the in-memory take still goes through Whisper.
    const threshold = silenceMs + (this.rtc ? 250 : 0)
    if (!this.manualFinish && 1000 * this.level.quiet >= threshold) void this.submit(false)
  }

  private cancelTurn() {
    this.armed = false
    this.playback?.abort()
    this.turn.abort()
    this.rtc?.reset()
    this.recognition?.cancel()
    this.recognition = undefined
    this.upload.cancel()
    this.take = this.mode === "ptt" ? new Take(speechMargin) : new Take()
    this.level = new SpeechLevel()
  }

  async speak(text: string, slow = false, arm = true, partner = false, words: string[] = []) {
    if (!this.mic) return
    this.cancelTurn()
    this.turn = new AbortController()
    this.playback = new AbortController()
    const { signal } = this.playback
    this.words = words
    this.armed = arm
    if (arm) this.rtc?.arm()
    this.status("speaking")
    const caption = (words: string) => {
      if (!signal.aborted) this.events.onCaption(words, "examiner")
    }
    const speed = slow ? 0.85 : this.speed
    try {
      if (this.rtc) {
        try {
          await this.rtc.read(text, speed, partner, caption, signal)
        } catch {
          if (!signal.aborted && this.rtc) this.fallback()
        }
      }
      if (!this.rtc && !signal.aborted) {
        await playPrompt(text, {
          speed, partner, signal, caption, online: this.online, context: this.mic.context,
          level: rms => this.events.onLevel(displayLevel(rms)),
        })
      }
    } catch {
      if (!signal.aborted)
        this.events.onFallback("Sound is unavailable. Follow the words on screen.")
    }
    if (signal.aborted) return
    caption(text)
    this.status(arm ? "listening" : "idle")
    if (arm && this.mode === "vad") this.capture()
    this.events.onLevel(0)
  }

  listen(words = this.words) {
    if (!this.mic || this.state === "thinking" || this.state === "recording") return
    this.playback?.abort()
    this.words = words
    if (!this.armed) {
      this.cancelTurn()
      this.turn = new AbortController()
      this.armed = true
      this.rtc?.arm()
    }
    this.status("listening")
    if (this.mode === "vad") this.capture()
  }

  press() {
    if (this.mode === "ptt" && this.armed && this.state !== "recording") {
      this.rtc?.push()
      this.startRecording()
    }
  }

  private startRecording() {
    if (!this.armed || this.state === "recording") return
    this.playback?.abort()
    this.level.quiet = 0
    this.status("recording")
    this.capture()
  }

  release() {
    if (this.state === "recording") this.take.requestStop()
  }

  private async submit(serverCommitted: boolean) {
    if (!this.armed || this.state !== "recording") return
    this.armed = false
    const { signal } = this.turn
    const take = this.take.finish(Math.max(0, this.level.quiet - speechMargin))
    const seconds = (take.size - 44) / 32000
    this.events.onLevel(0)
    if (seconds < 0.15 || (!this.level.heard && !serverCommitted && !this.recognition)) {
      this.events.onFallback("I couldn’t hear that. Try speaking a little closer.")
      this.cancelTurn()
      this.status("idle")
      this.listen()
      return
    }
    this.status("thinking")
    const compressed = this.upload.finish()
    let text = this.recognition ? await this.recognition.finish() : ""
    if (this.rtc && !signal.aborted) {
      try {
        text = await this.rtc.transcript(serverCommitted, signal)
      } catch {
        if (!signal.aborted && this.rtc) this.fallback()
      }
    }
    if (!text && this.online && !signal.aborted) {
      if (this.rtc) this.fallback()
      try {
        const audio = await compressed
        if (signal.aborted) return
        if (!audio)
          this.events.onFallback("I’ll use your recording to check the words instead.")
        text = await transcribe(audio ?? take, this.words, signal)
      } catch {
        if (!signal.aborted) this.events.onFallback("I couldn’t check your words. Listen back, try again or type your answer.")
      }
    }
    if (signal.aborted) return
    if (text) this.events.onCaption(text, "child")
    this.status("idle")
    this.events.onAnswer(text, take, seconds)
  }

  pause() {
    this.cancelTurn()
    this.lifetime.abort()
    this.rtc?.close()
    this.mic = undefined
    this.rtc = undefined
    this.state = "idle"
    this.events.onLevel(0)
  }

  dispose() {
    this.pause()
  }
}
