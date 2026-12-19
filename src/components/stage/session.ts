import { retellPrompt } from '@/lib/retell'
import { durations, getExam, mockTurns, nextIndex, nextTurn, partNames, quickTurns, scaffold } from '@/lib/exam'
import type { Answer, Level, Mode, Observation, Preferences, Session, Turn } from '@/lib/types'
import { callExaminer, evaluate, localOutcome } from '@/lib/scoring'
import { audioSample, speak, stopSpeaking, VoiceEngine, type VoiceProvider, type VoiceStatus } from '@/lib/voice'

export interface ExamProps {
  level: Level
  set: number
  mode: Mode
  part?: number
  drill?: Turn
  onDrillStart?: () => void
  onComplete: (session: Session, recordings: Record<string, Blob>) => void
}
export type Input = 'vad' | 'ptt' | 'text' | 'partner'
type Phase = 'ready' | 'checking' | 'connecting' | 'turn' | 'review' | 'marking' | 'feedback' | 'grading'
type Line = { name: string; text: string }

type View = {
  phase: Phase
  retell: boolean
  checked: boolean
  paused: boolean
  voice: VoiceStatus
  provider: VoiceProvider
  recognised?: number
  index: number
  input: Input
  turn: Turn
  elapsed: number
  notice: string
  captions: boolean
  hints: boolean
  tier: number
  draft: string
  childCaption: string
  spokenCaption: string
  history: Line[]
  retry: boolean
  take?: Blob
  celebrate: boolean
}

const initialTurn = {
  tier: 0, draft: '', childCaption: '', spokenCaption: '', hints: false, take: undefined, retry: false,
}

function asBase64(wav: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(wav)
  })
}

/**
 * Keep each media session outside the render cycle. A generation changes on
 * interrupt, replay, pause and disposal. Late callbacks from a previous
 * recording or network response cannot submit an answer to the next turn.
 */
export class SpeakingSession {
  readonly turns: Turn[]
  readonly names
  private view: View
  private handlers: Pick<ExamProps, 'onComplete' | 'onDrillStart'>
  private subscribers = new Set<() => void>()
  private engine?: VoiceEngine
  private generation = 0
  private request?: AbortController
  private answers: Answer[] = []
  private observations: Observation[] = []
  private manual?: Observation
  private recordings: Record<string, Blob> = {}
  private pending?: Answer
  private takeSeconds = 0
  private lastTick = 0
  private elapsedMs = 0
  private partStart = 0
  private nextHint = Infinity
  private helped = false
  private retried = false
  private repair = false
  private revealUntil = 0
  private online = false
  private browserSpeech = false
  private recognisedAt = 0
  private speed = 1
  private response = ''
  private forcedCaptions = false
  private holding = false
  private onLevel?: (value: number) => void

  setHandlers(handlers: Pick<ExamProps, 'onComplete' | 'onDrillStart'>) {
    this.handlers = handlers
  }

  watchLevel(listener: (value: number) => void) {
    this.onLevel = listener
  }

  constructor(readonly props: ExamProps, preferences: Preferences) {
    this.handlers = props
    if (props.drill) this.turns = [props.drill]
    else {
      const exam = getExam(props.level, props.set)
      this.turns = props.part ? quickTurns(exam, props.part) : props.mode === 'exam' ? mockTurns(exam) : exam.turns
    }
    this.names = partNames[props.level]
    this.view = {
      ...initialTurn, retell: false, phase: 'ready', checked: false, paused: false, voice: 'idle', provider: 'local',
      index: 0, input: 'vad', turn: this.turns[0], elapsed: 0, notice: '',
      captions: preferences.captions || props.mode === 'practice', history: [], celebrate: false,
    }
  }

  snapshot = () => this.view
  subscribe = (listener: () => void) => {
    this.subscribers.add(listener)
    return () => { this.subscribers.delete(listener) }
  }
  private set(changes: Partial<View>) {
    this.view = { ...this.view, ...changes }
    this.subscribers.forEach(listener => listener())
  }

  get returnPath() {
    const { drill, level, part } = this.props
    if (drill) return '/practice?level=' + level + '&bank=drills'
    return part ? '/practice' : '/'
  }

  get started() {
    return this.view.phase !== 'ready' && this.view.phase !== 'checking'
  }
  get timeLeft() {
    const { turn, elapsed } = this.view
    const limit = turn.phaseSeconds ?? durations[this.props.level][turn.part - 1]
    return Math.max(0, limit - elapsed)
  }
  get role() {
    return this.view.turn.role === 'partner' ? 'Simulated partner' : 'Ms Clara'
  }

  private cancel() {
    this.generation++
    this.holding = false
    this.request?.abort()
    this.engine?.dispose()
    this.engine = undefined
    stopSpeaking()
    this.onLevel?.(0)
  }

  dispose = () => {
    this.cancel()
    this.recordings = {}
  }

  private createEngine() {
    const engine = new VoiceEngine({
      onLevel: level => {
        if (this.engine === engine) this.onLevel?.(level)
      },
      onProvider: provider => {
        if (this.engine === engine && !this.view.paused) this.set({ provider })
      },
      onStatus: voice => {
        if (this.engine !== engine || this.view.paused) return
        if (voice === 'listening') this.nextHint = this.elapsedMs + 6600
        if (voice === 'recording') {
          this.holding = this.view.input === 'ptt'
          this.set({ voice, recognised: undefined })
        } else this.set({ voice })
      },
      onCaption: (text, who) => {
        if (this.engine === engine && !this.view.paused) {
          this.set(who === 'child' ? { childCaption: text } : { spokenCaption: text })
        }
      },
      onAnswer: (text, blob, seconds) => {
        if (this.engine !== engine || this.view.phase !== 'turn' || this.view.paused) return
        this.holding = false
        this.takeSeconds = seconds
        this.set({ take: blob, childCaption: '', voice: 'idle' })
        if (text.trim()) void this.submit(text, true)
        else this.set({ phase: 'review', captions: true })
      },
      onFallback: message => {
        if (this.engine !== engine) return
        this.forcedCaptions = true
        this.set({ notice: message, captions: true })
      },
      onError: message => {
        if (this.engine !== engine) return
        this.useTyping(message)
      },
    })
    this.engine = engine
    return engine
  }

  select(input: Input) {
    this.set({ input, notice: '' })
  }

  retell(value: boolean) {
    this.set({ retell: value })
  }

  get prompt() {
    const { turn, retell } = this.view
    return retell ? retellPrompt(turn) : turn.prompt
  }

  async check() {
    if (this.view.phase !== 'ready') return
    this.cancel()
    const generation = this.generation
    this.set({ phase: 'checking', notice: '', checked: false })
    try {
      const checked = await this.createEngine().check()
      if (generation !== this.generation) return
      this.set({
        phase: 'ready', checked,
        notice: checked ? '' : 'I couldn’t hear you. Check your microphone and try again, or type instead.',
      })
    } catch (error) {
      if (generation === this.generation) {
        this.set({ phase: 'ready', notice: error instanceof Error ? error.message : 'Please allow microphone access or choose typing.' })
      }
    } finally {
      if (generation === this.generation) this.cancel()
    }
  }

  cancelCheck() {
    this.cancel()
    this.set({ phase: 'ready', notice: '' })
  }

  async start(online: boolean, speed: number, captions: boolean, browserSpeech = false) {
    if (this.view.phase !== 'ready') return
    this.online = online && this.view.input !== 'partner'
    this.browserSpeech = !this.online && browserSpeech
    this.speed = speed
    this.set({ captions: captions || this.props.mode === 'practice' || this.view.input === 'text' })
    await this.connect()
  }

  private async connect() {
    const { input } = this.view
    const generation = this.generation
    this.set({ phase: 'connecting', paused: false, voice: 'idle', notice: '' })
    if (input !== 'text' && input !== 'partner') {
      try {
        await this.createEngine().connect(input, this.speed, this.online, this.browserSpeech)
      } catch (error) {
        if (generation !== this.generation) return
        this.cancel()
        this.set({
          phase: this.answers.length || this.view.history.length ? 'turn' : 'ready',
          paused: Boolean(this.answers.length || this.view.history.length),
          checked: false, input: 'text', captions: true,
          notice: error instanceof Error ? error.message : 'The microphone is unavailable. You can type your answers.',
        })
        return
      }
    }
    if (generation !== this.generation) return
    this.lastTick = performance.now()
    if (!this.view.history.length && this.props.drill) this.handlers.onDrillStart?.()
    this.beginTurn(this.view.history.length === 0)
  }

  private beginTurn(append: boolean) {
    const { history, turn } = this.view
    if (this.view.retell && turn.visual) this.helped = true
    this.nextHint = this.elapsedMs + 6600
    this.set({
      phase: 'turn', childCaption: '', spokenCaption: '', voice: 'idle', take: undefined,
      history: append ? [...history, { name: this.role, text: this.prompt }] : history,
    })
    void this.say(this.prompt)
  }

  private async say(text: string, slow = false, arm = true) {
    const generation = ++this.generation
    const partner = this.view.turn.role === 'partner'
    this.holding = false
    this.set({ voice: 'speaking', spokenCaption: '', childCaption: '' })
    try {
      if (this.engine) await this.engine.speak(text, slow, arm, partner, this.view.turn.words)
      else await speak(text, slow ? 0.85 : this.speed, this.online, partner)
    } catch {
      if (generation !== this.generation) return
      this.forcedCaptions = true
      this.set({ captions: true, notice: 'Sound is unavailable. You can follow the words on screen.' })
      if (arm) this.engine?.listen()
    }
    if (generation !== this.generation || this.view.paused) return
    this.nextHint = this.elapsedMs + 6600
    if (this.view.voice === 'speaking') {
      this.set({ voice: this.engine && arm ? 'listening' : 'idle', spokenCaption: '' })
    }
    if (!arm && this.engine && !this.forcedCaptions && !this.view.retry) this.advance()
  }

  replay() {
    const { phase, paused, voice } = this.view
    if (phase === 'turn' && !paused && voice !== 'thinking' && voice !== 'recording') {
      this.repair = true
      void this.say(this.prompt, true)
    }
  }

  private useTyping(message: string) {
    this.cancel()
    this.set({
      input: 'text', captions: true, notice: message, voice: 'idle',
      phase: this.view.phase === 'connecting' ? 'turn' : this.view.phase,
    })
    if (!this.view.history.length) this.beginTurn(true)
  }

  typeInstead() {
    this.useTyping('')
  }

  edit(draft: string) {
    this.set({ draft })
    this.nextHint = this.elapsedMs + 6600
  }

  press() {
    const { phase, paused, voice, input } = this.view
    if (phase !== 'turn' || paused || voice === 'thinking' || input !== 'ptt' || this.holding) return
    this.holding = true
    this.engine?.press()
  }
  release() {
    if (!this.holding) return
    this.holding = false
    this.engine?.release()
  }
  toggleMic() {
    if (this.view.phase !== 'turn' || this.view.paused) return
    if (this.view.input === 'ptt') {
      if (this.holding) this.release()
      else this.press()
    } else if (this.view.voice === 'recording') this.engine?.release()
    else if (this.view.voice === 'listening') this.pause()
    else this.engine?.listen()
  }

  hints() {
    if (this.props.mode === 'exam') return
    if (this.view.phase !== 'turn' && this.view.phase !== 'review') return
    this.helped = true
    this.set({ hints: !this.view.hints })
  }

  captions() {
    this.set({ captions: !this.view.captions })
  }

  tick = () => {
    const now = performance.now()
    const { paused, phase, elapsed, draft, voice, tier, celebrate, turn } = this.view
    const delta = now - this.lastTick
    this.lastTick = now
    if (paused) return
    if (this.view.recognised !== undefined && !this.view.captions && now - this.recognisedAt > 2500) {
      this.set({ recognised: undefined })
    }
    if (celebrate && now >= this.revealUntil) this.set({ celebrate: false })
    if (phase !== 'turn' || voice === 'thinking') return
    // Give the learner the full extended turn, starting after the question.
    if ((turn.visual?.kind === 'photo' || turn.visual?.kind === 'comparison') && voice === 'speaking') return
    this.elapsedMs += delta
    const seconds = Math.floor((this.elapsedMs - this.partStart) / 1000)
    if (seconds !== elapsed) this.set({ elapsed: seconds })
    if (this.props.mode === 'practice' && !draft.trim() && tier < 3
      && (voice === 'listening' || voice === 'idle') && this.elapsedMs >= this.nextHint) {
      this.helped = true
      this.nextHint = this.elapsedMs + 8000
      this.set({ tier: tier + 1 })
    }
  }

  get cue() {
    return this.view.tier ? scaffold(this.view.turn, this.view.tier) : ''
  }

  partnerDone() {
    if (this.view.phase !== 'turn' || this.view.input !== 'partner') return
    this.generation++
    stopSpeaking()
    this.set({ phase: 'review', voice: 'idle' })
  }

  review(evidence: 'self' | 'human', result: 'yes' | 'again' | 'unsure') {
    const { phase, turn, take } = this.view
    if (phase !== 'review') return
    const outcome = result === 'unsure' ? 'Unobserved' : result === 'again' ? 'Try again'
      : this.helped ? 'With a hint' : 'Independent'
    this.manual = { turnId: turn.id, part: turn.part, evidence, outcome }
    this.pending = {
      turnId: turn.id, part: turn.part, prompt: this.prompt, text: '', input: 'voice',
      seconds: take ? this.takeSeconds : 0, helped: this.helped, words: turn.words,
    }
    if (result === 'yes' && turn.visual?.kind === 'card' && turn.visual.asking && turn.expected) {
      this.response = turn.expected
      this.set({ phase: 'feedback', history: [...this.view.history, { name: this.role, text: this.response }] })
      void this.say(this.response, false, false)
    } else this.advance()
  }

  retry() {
    this.repair = true
    if (this.view.phase === 'review') {
      this.set({ take: undefined, draft: '' })
      this.beginTurn(false)
    } else if (this.view.phase === 'feedback') {
      this.generation++
      stopSpeaking()
      this.retried = true
      this.helped = true
      this.pending = undefined
      this.set({ ...initialTurn, tier: this.props.mode === 'practice' ? Math.min(3, this.view.tier + 1) : 0 })
      this.beginTurn(true)
    }
  }

  async submit(text = this.view.draft, recognised = false) {
    const { turn, phase, take } = this.view
    if ((phase !== 'turn' && phase !== 'review') || this.view.paused || !text.trim()) return
    this.generation++
    if (!this.engine) stopSpeaking()
    if (/^(?:sorry[, ]+)?(?:(?:can|could|would) you )?(?:please )?(?:repeat(?: (?:that|the question))?|say (?:that|it) again)(?:,? please)?[.!?]*$/i.test(text.trim())) {
      this.set({ draft: '', take: undefined, phase: 'turn' })
      this.replay()
      return
    }
    this.pending = {
      turnId: turn.id, part: turn.part, prompt: this.prompt, text: recognised ? text : text.trim().slice(0, 3000),
      seconds: take ? Math.min(3600, this.takeSeconds) : 0, input: take ? 'voice' : 'text',
      helped: this.helped, expected: turn.expected, words: turn.words,
    }
    if (recognised) this.recognisedAt = performance.now()
    this.set({
      recognised: recognised ? this.view.history.length : undefined,
      history: [...this.view.history, { name: 'You', text: this.pending.text }],
      draft: '', spokenCaption: '', childCaption: '', hints: false,
    })
    await this.mark()
  }

  private async mark() {
    if (!this.pending) return
    this.set({ phase: 'marking', voice: 'thinking' })
    const generation = ++this.generation
    this.request = new AbortController()
    if (this.view.turn.visual?.kind === 'story' && this.turns[this.view.index + 1]?.visual?.kind === 'story') {
      return this.advance()
    }
    const { signal } = this.request
    const result = await callExaminer(this.pending, this.props.mode, this.online, signal)
      .catch(error => { if (!signal.aborted) throw error })
    if (!result) return
    if (generation !== this.generation) return
    if (result.offline && this.online) this.set({ notice: 'We’re using on-device feedback for now.' })
    const retry = !!result.retry && !this.retried
    this.response = result.feedback || (retry ? 'Could you try that once more?' : '')
    if (!this.response) return this.advance()
    this.set({
      phase: 'feedback', retry,
      history: [...this.view.history, { name: this.role, text: this.response }],
    })
    void this.say(this.response, false, false)
  }

  advance() {
    if (!this.pending || this.view.paused) return
    this.generation++
    stopSpeaking()
    const { turn, index, elapsed, take } = this.view
    const observation: Observation = this.manual ?? {
      turnId: turn.id, part: turn.part, evidence: 'local',
      outcome: localOutcome(this.pending),
    }
    if (this.repair || /\b(sorry|I mean|actually)\b/i.test(this.pending.text)) observation.repair = true
    this.observations.push(observation)
    this.repair = false
    this.manual = undefined
    this.answers.push(this.pending)
    if (take) this.recordings[turn.id] = take
    const target = nextIndex(this.turns, index, elapsed, this.props.mode, this.props.level)
    const next = this.props.mode === 'exam' || !this.pending.text ? this.turns[target] : nextTurn(this.turns, index, this.pending.text, target)
    this.pending = undefined
    if (!next) {
      this.engine?.dispose()
      this.engine = undefined
      void this.finish()
      return
    }
    const celebrate = next.part !== turn.part
    const freshTimer = celebrate || next.phase !== turn.phase || next.visual?.kind === 'photo'
    if (freshTimer) this.partStart = this.elapsedMs
    if (celebrate) this.revealUntil = performance.now() + 2100
    this.helped = false
    this.retried = false
    this.set({ ...initialTurn, index: target, turn: next, elapsed: freshTimer ? 0 : elapsed, celebrate })
    this.beginTurn(true)
  }

  private async finish() {
    this.set({ phase: 'grading', voice: 'thinking', paused: false })
    const generation = ++this.generation
    this.request = new AbortController()
    let audio: string | undefined
    if (this.online && Object.keys(this.recordings).length) {
      try {
        audio = await asBase64(await audioSample(Object.values(this.recordings)))
      } catch {
        // Text evidence is still useful, but leave pronunciation unscored.
      }
    }
    if (generation !== this.generation) return
    const { level, mode, set, part, drill } = this.props
    const { signal } = this.request
    const report = await evaluate(level, this.answers, this.online, signal, audio)
      .catch(error => { if (!signal.aborted) throw error })
    if (generation !== this.generation || !report) return
    // In a local mock, marking can finish in the same render as recognition.
    // Let the last spoken answer appear before switching to the report.
    const remaining = 1500 - (performance.now() - this.recognisedAt)
    if (this.view.recognised !== undefined && remaining > 0) {
      await new Promise(resolve => window.setTimeout(resolve, remaining))
      if (generation !== this.generation) return
    }
    const { evaluation } = report
    this.handlers.onComplete({
      id: crypto.randomUUID(), date: new Date().toISOString(), level, mode, set, part, evaluation,
      observations: this.observations, variant: drill ? 'drill' : this.view.retell ? 'retell' : undefined,
      drillId: drill?.id,
      seconds: Math.round(this.answers.reduce((sum, answer) => sum + answer.seconds, 0)),
    }, this.recordings)
  }

  pause = () => {
    if (this.view.phase === 'checking') return this.cancelCheck()
    if (!this.started || this.view.paused) return
    this.cancel()
    this.set({ paused: true, voice: 'idle' })
  }

  async resume(input: Input, speed: number) {
    if (!this.view.paused) return
    this.speed = speed
    if (input === 'partner') this.online = false
    this.set({ paused: false, input, captions: input === 'text' || this.view.captions })
    if (this.view.phase === 'grading') return this.finish()
    const phase = this.view.phase
    if (phase === 'review' || this.pending) {
      // Retain an already-finished recording or answer across pauses.
      if (input !== 'text' && input !== 'partner') {
        const generation = this.generation
        this.set({ phase: 'connecting' })
        try {
          await this.createEngine().connect(input, speed, this.online, this.browserSpeech)
        } catch {
          if (generation === this.generation) this.useTyping('Please type your answer to carry on.')
        }
        if (this.view.paused) return
        this.set({ phase })
      }
      if (phase === 'review') return
      if (phase === 'feedback') return this.say(this.response, false, false)
      return this.mark()
    }
    await this.connect()
  }
}
