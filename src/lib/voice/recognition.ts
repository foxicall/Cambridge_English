// Browser support varies. Some engines send audio to their own servers.
// The caller must obtain permission from a grown-up before starting a turn.
type Alternatives = ArrayLike<{ transcript: string }> & { isFinal: boolean }
type ResultEvent = { results: ArrayLike<Alternatives> }
type Recognizer = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: ResultEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  onspeechstart: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type Constructor = new () => Recognizer

function engine() {
  if (typeof window === "undefined") return
  const browser = window as Window & { SpeechRecognition?: Constructor; webkitSpeechRecognition?: Constructor }
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition
}

export function supportsBrowserSpeech() {
  return typeof engine() === "function"
}

type RecognitionEvents = {
  started: () => void
  caption: (text: string) => void
  fallback: (message: string) => void
}

function explanation(reason: string) {
  if (reason === "not-allowed" || reason === "service-not-allowed")
    return "Speech recognition needs browser permission. Listen back or type instead."
  if (reason === "network")
    return "Your browser couldn’t reach its speech service. Listen back or type instead."
  if (reason === "no-speech")
    return "I didn’t catch your words. Listen back or try again."
  return "Browser speech recognition is unavailable. Listen back or type instead."
}

/** One recognition session per turn. Interim hypotheses replace each other.
 * Only a complete final result is eligible for a review or a follow-up. */
export class BrowserRecognition {
  private recognizer?: Recognizer
  private final = ""
  private pending = false
  private done = false
  private resolve?: (value: string) => void
  private deadline?: ReturnType<typeof setTimeout>

  constructor(private events: RecognitionEvents, private create = engine()) {}

  start() {
    if (this.done || this.recognizer) return
    try {
      if (!this.create) return this.fail("unsupported")
      const recognizer = this.recognizer = new this.create()
      recognizer.lang = "en-GB"
      recognizer.interimResults = true
      recognizer.continuous = true
      recognizer.onspeechstart = this.events.started
      recognizer.onresult = event => {
        if (this.done) return
        const results = Array.from(event.results)
        const text = results.reduce((prefix, result) => {
          const part = result[0]?.transcript ?? ""
          // Some engines include the space between results and others omit it.
          const separator = /\S$/.test(prefix) && /^[a-z0-9]/i.test(part) ? " " : ""
          return prefix + separator + part
        }, "")
        this.pending = results.some(result => !result.isFinal)
        this.final = this.pending || !text.trim() ? "" : text
        if (text.trim()) this.events.started()
        this.events.caption(text)
      }
      recognizer.onerror = event => this.fail(event.error)
      recognizer.onend = () => {
        if (!this.final || this.pending) return this.fail("no-speech")
        this.close(this.final)
      }
      recognizer.start()
    } catch {
      this.fail("unsupported")
    }
  }

  finish(): Promise<string> {
    if (!this.recognizer || this.done) return Promise.resolve(this.final)
    return new Promise(resolve => {
      this.resolve = resolve
      this.deadline = setTimeout(() => {
        if (this.final && !this.pending) this.close(this.final)
        else this.fail("no-speech")
      }, 2500)
      try { this.recognizer?.stop() } catch { this.fail("unsupported") }
    })
  }

  private fail(reason: string) {
    if (this.done) return
    this.close("")
    this.events.caption("")
    this.events.fallback(explanation(reason))
  }

  private close(text: string) {
    clearTimeout(this.deadline)
    this.done = true
    this.final = text
    if (this.recognizer) {
      this.recognizer.onend = this.recognizer.onerror = this.recognizer.onspeechstart = this.recognizer.onresult = null
      try { this.recognizer.abort() } catch { /* Some engines already stopped. */ }
      this.recognizer = undefined
    }
    this.resolve?.(text)
  }

  cancel() {
    this.close("")
  }
}
