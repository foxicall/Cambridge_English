// Browser support varies. Some engines send audio to their own servers.
// The caller must obtain permission from a grown-up before starting a turn.
type Alternatives = ArrayLike<{ transcript: string }> & { isFinal: boolean }
type ResultEvent = { results: ArrayLike<Alternatives> }
type Phrase = { phrase: string; boost: number }
type Recognizer = {
  lang: string
  processLocally?: boolean
  quality?: string
  phrases?: Phrase[]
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
type Constructor = {
  new (): Recognizer
  available?: (options: { langs: string[]; processLocally: boolean; quality: string }) => Promise<string>
}

const language = "en-GB"

function phraseConstructor() {
  if (typeof window === "undefined") return
  return (window as Window & {
    SpeechRecognitionPhrase?: new (phrase: string, boost: number) => Phrase
  }).SpeechRecognitionPhrase
}

function engine() {
  if (process.env.NEXT_PUBLIC_PLAY_BUILD === 'true') return
  if (typeof window === "undefined") return
  const browser = window as Window & { SpeechRecognition?: Constructor; webkitSpeechRecognition?: Constructor }
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition
}

export function supportsBrowserSpeech() {
  return typeof engine() === "function"
}

// Chromium rejects phrases on network recognition. Check the installed pack
// after browser-speech consent, without starting a download or delaying a turn.
export async function supportsLocalPhrases() {
  try {
    return !!phraseConstructor() && await engine()?.available?.({
      langs: [language], processLocally: true, quality: "dictation",
    }) === "available"
  } catch {
    return false
  }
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

  start(terms?: readonly string[]): void {
    if (this.done || this.recognizer) return
    let heard = false
    let hinted = false
    const retryWithoutPhrases = () => {
      // Retry at most once. Restarting mid-answer would discard the first
      // words, so keep the recording for review if speech has begun.
      if (!hinted || heard || this.resolve || this.done) return false
      this.detach()
      this.start([])
      return true
    }
    try {
      if (!this.create) return this.fail("unsupported")
      const recognizer = this.recognizer = new this.create()
      recognizer.lang = language
      recognizer.interimResults = true
      recognizer.continuous = true
      if (terms && "processLocally" in recognizer) {
        recognizer.processLocally = true
        if ("quality" in recognizer) recognizer.quality = "dictation"
        const Hint = phraseConstructor()
        if (terms.length && Hint && "phrases" in recognizer) {
          // A light bias for topic words, never a fixed list of valid answers.
          hinted = true
          recognizer.phrases = terms.slice(0, 1000).map(word => new Hint(word, 1.5))
        }
      }
      recognizer.onspeechstart = () => {
        heard = true
        this.events.started()
      }
      recognizer.onresult = event => {
        if (this.done) return
        heard = true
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
      recognizer.onerror = event => {
        if (event.error === "phrases-not-supported" && retryWithoutPhrases()) return
        this.fail(event.error)
      }
      recognizer.onend = () => {
        if (!this.final || this.pending) return this.fail("no-speech")
        this.close(this.final)
      }
      recognizer.start()
    } catch {
      if (!retryWithoutPhrases()) this.fail("unsupported")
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

  private detach() {
    if (this.recognizer) {
      this.recognizer.onend = this.recognizer.onerror = this.recognizer.onspeechstart = this.recognizer.onresult = null
      try { this.recognizer.abort() } catch { /* Some engines already stopped. */ }
      this.recognizer = undefined
    }
  }

  private close(text: string) {
    clearTimeout(this.deadline)
    this.done = true
    this.final = text
    this.detach()
    this.resolve?.(text)
  }

  cancel() {
    this.close("")
  }
}
