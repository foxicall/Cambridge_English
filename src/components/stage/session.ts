import { scenarioVocabulary } from '@/lib/gemini/vocabulary'
import { habit } from '@/lib/habits'
import type { Scenario } from '@/lib/qbank/build'
import { rules } from '@/lib/rules'
import { retellPrompt } from '@/lib/retell'
import { findTurn, durations, getExam, mockTurns, nextIndex, nextTurn, partNames, quickTurns, scaffold } from '@/lib/exam'
import type { Answer, Level, Mode, Observation, Preferences, Session, Turn, TurnReview } from '@/lib/types'
import { callExaminer, evaluate, evaluateTurn, localOutcome, localTurn } from '@/lib/scoring'
import { audioSample, speak, stopSpeaking, VoiceEngine, type VoiceProvider, type VoiceStatus } from '@/lib/voice'

function speechHints(turn: Turn) {
  return findTurn(turn.id) ? scenarioVocabulary(turn.id) : turn.words
}

export interface ExamProps {
  level: Level
  set: number
  mode: Mode
  part?: number
  drill?: Turn
  scenarios?: Scenario[]
  onScenarioStart?: (id:string)=>void
  onDrillStart?: () => void
  onComplete: (session: Session, recordings: Record<string, Blob>, scoreOnDevice: boolean) => void
}
export type Input = 'vad' | 'ptt' | 'text' | 'partner'
type Phase = 'ready' | 'checking' | 'connecting' | 'turn' | 'review' | 'marking' | 'feedback' | 'grading'
type Line = { name: string; text: string }
type Attempt = { review: TurnReview; picture?: number; pending?: Promise<void> }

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
  preview: number
  manualFinish: boolean
  notice: string
  captions: boolean
  hints: boolean
  tier: number
  draft: string
  childCaption: string
  spokenCaption: string
  speakingLine?: number
  history: Line[]
  retry: boolean
  take?: Blob
  celebrate: boolean
}

const partnerName = 'Simulated partner'
export const closing = 'Thank you. That is the end of the test.'

// Match a complete request, so a candidate discussing a question can
// still use phrases like “repeat that” as part of a longer answer.
function asksToRepeat(text: string) {
  const request = text.toLowerCase().replace(/[.,!?:]/g, ' ').trim().replace(/\s+/g, ' ')
    .replace(/^(?:i['’]m |i am )?sorry /, '').replace(/ please$/, '')
    .replace(/^(?:can|could|would) you /, '').replace(/^please /, '')
  return /^(?:pardon|repeat(?: (?:that|it|the question))?|mind repeating (?:that|it|the question)|say (?:that|it|the question) again)$/.test(request)
}

const initialTurn = {
  speakingLine: undefined, preview: 0,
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
  private handlers: Pick<ExamProps, 'onComplete' | 'onDrillStart' | 'onScenarioStart'>
  private subscribers = new Set<() => void>()
  private engine?: VoiceEngine
  private generation = 0
  private request?: AbortController
  // Only the answer accepted for each question counts in the final rubric.
  // Each retry still has its own entry and audio in the open report.
  private answers: Answer[] = []
  private attempts: Attempt[] = []
  private checks = new AbortController()
  private feedbackBusy = false
  private observations: Observation[] = []
  private manual?: Observation
  private recordings: Record<string, Blob> = {}
  private pending?: Answer
  private takeSeconds = 0
  private lastTick = 0
  private elapsedMs = 0
  private phaseStart = 0
  private previewMs = 0
  private nextHint = Infinity
  private helped = false
  private retried = false
  private repair = false
  private revealUntil = 0
  private online = false
  private browserSpeech = false
  private deviceScoring = false
  private recognisedAt = 0
  private speed = 1
  private response = ''
  private forcedCaptions = false
  private holding = false
  private onLevel?: (value: number) => void

  setHandlers(handlers: Pick<ExamProps, 'onComplete' | 'onDrillStart' | 'onScenarioStart'>) {
    this.handlers = handlers
  }

  watchLevel(listener: (value: number) => void) {
    this.onLevel = listener
  }

  constructor(readonly props: ExamProps, preferences: Preferences) {
    this.handlers = props
    if (props.scenarios) this.turns = props.scenarios.flatMap(item => props.mode === 'exam' ? item.mockTurns : item.turns)
    else if (props.drill) this.turns = [props.drill]
    else {
      const exam = getExam(props.level, props.set)
      this.turns = props.part ? quickTurns(exam, props.part) : props.mode === 'exam' ? mockTurns(exam) : exam.turns
    }
    this.names = partNames[props.level]
    this.view = {
      ...initialTurn, manualFinish: false, retell: false, phase: 'ready', checked: false, paused: false, voice: 'idle', provider: 'local',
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
    if (this.props.scenarios) return '/practice?bank=scenarios&level=' + rules[level].slug + (part ? '&part=' + part : '')
    if (drill) return '/practice?level=' + rules[level].slug + '&bank=drills'
    return part ? '/practice' : '/'
  }

  get started() {
    return this.view.phase !== 'ready' && this.view.phase !== 'checking'
  }
  get scoringOnDevice() { return this.deviceScoring }
  get timeLeft() {
    const { turn, elapsed } = this.view
    const limit = turn.phaseSeconds ?? durations[this.props.level][turn.part - 1]
    return Math.max(0, limit - elapsed)
  }
  get canWaitForDone() {
    const { input, provider, turn } = this.view
    const solo = turn.phase === 'description' || turn.phase === 'comparison' || turn.phase === 'longTurn'
    return solo && input === 'vad' && (provider === 'local' || provider === 'http')
  }
  waitForDone(enabled: boolean) {
    this.set({ manualFinish: enabled })
    this.engine?.waitForDone(enabled && this.canWaitForDone)
  }
  startNow() {
    if (this.previewMs <= 0) return
    this.previewMs = 0
    this.lastTick = performance.now()
    this.set({ preview: 0 })
  }

  private get examiner() {
    return this.props.mode === 'exam' ? 'Examiner' : 'Ms Clara'
  }
  get role() {
    return this.view.turn.role === 'partner' ? partnerName : this.examiner
  }
  get speaker() {
    const { speakingLine, history } = this.view
    return speakingLine === undefined ? this.role : history[speakingLine]?.name ?? this.role
  }
  get introducing() {
    const { phase, voice, speakingLine, history } = this.view
    return phase === 'turn' && voice === 'speaking' && speakingLine !== undefined && speakingLine < history.length - 1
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
    this.checks.abort()
    this.attempts = []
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
          this.startNow()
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
        else if (this.deviceScoring) {
          // Wait until the end to recognise the recordings. On the exchange
          // card, check that the learner asked before giving the hidden fact.
          const picture = this.view.turn.visual
          if (picture?.kind === 'card' && picture.asking) this.set({ phase: 'review' })
          else this.deferRecording()
        } else this.set({ phase: 'review', captions: true })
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

  acceptMicTest() {
    if (this.view.phase === 'ready') this.set({ checked: true, notice: '' })
  }

  async check() {
    if (this.view.phase !== 'ready') return
    this.cancel()
    const generation = this.generation
    this.set({ phase: 'checking', notice: '', checked: false, voice: 'idle' })
    try {
      await this.createEngine().check()
      if (generation === this.generation) this.set({ phase: 'ready', checked: true, notice: '' })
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
    this.set({ phase: 'ready', notice: '', voice: 'idle' })
  }

  async start(online: boolean, speed: number, captions: boolean, browserSpeech = false, scoreOnDevice = false) {
    if (this.view.phase !== 'ready') return
    if (this.checks.signal.aborted) this.checks = new AbortController()
    this.online = online && this.view.input !== 'partner'
    this.browserSpeech = !this.online && browserSpeech
    this.deviceScoring = scoreOnDevice && !this.online && !this.browserSpeech && this.props.mode === 'exam'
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
    this.response = ''
    this.feedbackBusy = false
    const { history, turn, index, speakingLine } = this.view
    if (this.view.retell && turn.visual) this.helped = true
    this.nextHint = this.elapsedMs + 6600
    // Read the examiner's introduction and the partner's own contribution
    // separately. The candidate's prompt remains the only scored question.
    const lead: Line[] = []
    this.engine?.waitForDone(this.view.manualFinish && this.canWaitForDone)
    if (append && !this.retried) {
      if (this.turns[index - 1]?.part !== turn.part) {
        const item = this.props.scenarios?.find(s => s.part === turn.part)
        if (item) this.handlers.onScenarioStart?.(item.id)
      }
      if (this.props.mode === 'exam' && this.turns[index - 1]?.part !== turn.part) {
        const rule = rules[this.props.level]
        lead.push({ name: this.examiner, text: rule.frames[turn.part - 1] })
        // Board reading for FCE and CAE, thinking time for a CPE topic card.
        this.previewMs = turn.part === 3 ? (rule.phases.preview ?? 0) * 1000 : 0
      }
      if (turn.partnerSpeech) lead.push({ name: partnerName, text: turn.partnerSpeech })
    } else if (!append && speakingLine !== undefined) {
      // A pause during the partner's long turn should not skip their speech.
      lead.push(...history.slice(speakingLine, -1))
    }
    this.set({
      phase: 'turn', childCaption: '', spokenCaption: '', voice: 'idle', take: undefined,
      preview: Math.ceil(this.previewMs / 1000),
      history: append ? [...history, ...lead, { name: this.role, text: this.prompt }] : history,
    })
    void this.say(this.prompt, false, true, lead)
  }

  private async say(text: string, slow = false, arm = true, lead: Line[] = []) {
    const generation = ++this.generation
    const lines = [...lead, { name: this.role, text }]
    const offset = this.view.history.length - lines.length
    this.holding = false
    // A dynamic coaching line may need a device voice. The next recorded
    // prompt can still play, so keep any sound warning with its own turn.
    if (this.view.notice.startsWith('Sound is unavailable.')) this.set({ notice: '' })
    for (const [i, line] of lines.entries()) {
      const listen = arm && i === lines.length - 1
      const partner = line.name === partnerName
      this.set({ voice: 'speaking', speakingLine: offset + i, spokenCaption: '', childCaption: '' })
      try {
        if (this.engine) await this.engine.speak(line.text, slow, listen, partner, speechHints(this.view.turn))
        else await speak(line.text, slow ? 0.85 : this.speed, this.online, partner)
      } catch {
        if (generation !== this.generation) return
        this.forcedCaptions = true
        this.set({ captions: true, notice: 'Sound is unavailable. You can follow the words on screen.' })
        if (listen) this.engine?.listen()
      }
      if (generation !== this.generation || this.view.paused) return
    }
    this.lastTick = performance.now()
    this.nextHint = this.elapsedMs + 6600
    this.set({ speakingLine: undefined, spokenCaption: '' })
    if (this.view.voice === 'speaking') this.set({ voice: this.engine && arm ? 'listening' : 'idle' })
    if (!arm && this.props.mode === 'exam' && this.engine && !this.forcedCaptions && !this.view.retry) this.advance()
  }

  skipIntroduction() {
    if (this.introducing && !this.view.paused) void this.say(this.prompt)
  }

  get partnerLine() {
    const { history, turn } = this.view
    const prior = history.at(-2)
    return prior?.name === partnerName && prior.text === turn.partnerSpeech ? prior : undefined
  }

  replay(includePartner = false) {
    const { phase, paused, voice } = this.view
    if (phase === 'turn' && !paused && voice !== 'thinking' && voice !== 'recording') {
      this.repair = true
      const partner = includePartner && this.partnerLine
      void this.say(this.prompt, true, true, partner ? [partner] : [])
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
    if (draft.trim()) this.startNow()
    this.set({ draft })
    this.nextHint = this.elapsedMs + 6600
  }

  press() {
    const { phase, paused, voice, input } = this.view
    if (phase !== 'turn' || paused || voice === 'thinking' || input !== 'ptt' || this.holding) return
    this.holding = true
    if (this.introducing) this.takeFloor()
    this.engine?.press()
  }
  release() {
    if (!this.holding) return
    this.holding = false
    this.engine?.release()
  }
  private takeFloor() {
    // Interrupt a queued introduction only on the learner's explicit tap.
    this.generation++
    this.set({ speakingLine: undefined, spokenCaption: '' })
    this.engine?.listen(speechHints(this.view.turn))
  }
  toggleMic() {
    if (this.view.phase !== 'turn' || this.view.paused) return
    if (this.view.input === 'ptt') {
      if (this.holding) this.release()
      else this.press()
    } else if (this.view.voice === 'recording') this.engine?.release()
    else if (this.view.voice === 'listening') this.pause()
    else this.takeFloor()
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
    // The learner's long turn and response begin after the prompt, even
    // when they first need to hear a complete partner turn. Shared task
    // clocks include the simulated partner's replies during discussion.
    if (voice === 'speaking' && (this.introducing || turn.role === 'examiner')) return
    if (this.previewMs > 0) {
      this.previewMs = Math.max(0, this.previewMs - delta)
      const preview = Math.ceil(this.previewMs / 1000)
      if (preview !== this.view.preview) this.set({ preview })
      return
    }
    this.elapsedMs += delta
    const seconds = Math.floor((this.elapsedMs - this.phaseStart) / 1000)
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
    this.set({ phase: 'review', voice: 'idle', speakingLine: undefined })
  }

  private untranscribed(): Answer {
    const { turn, take } = this.view
    return {
      turnId: turn.id, part: turn.part, prompt: this.prompt, text: '', input: 'voice',
      seconds: take ? this.takeSeconds : 0, helped: this.helped, words: turn.words,
    }
  }

  private addAttempt(answer: Answer) {
    const { level, mode } = this.props
    const { turn, take } = this.view
    const recordingKey = take ? turn.id + '-take-' + this.attempts.length : undefined
    if (recordingKey && take) this.recordings[recordingKey] = take
    const attempt: Attempt = {
      review: { ...localTurn(level, answer), recordingKey,
        ...(recordingKey && !answer.text.trim() && { needsTranscript: true }) },
      picture: turn.visual?.kind === 'story' ? turn.visual.active : undefined,
    }
    this.attempts.push(attempt)
    if (!this.online || !answer.text) return
    // The assessment belongs to this exact attempt, even when a retry has
    // the same turn ID. A later result must never change another answer.
    const { signal } = this.checks
    attempt.pending = evaluateTurn(level, answer, mode, true, signal).then(review => {
      if (signal.aborted || review.turnId !== answer.turnId) return
      attempt.review = { ...review, recordingKey }
      if (this.feedback.includes(attempt)) this.set({})
    }).catch(() => {
      // The local review is already available, including after pause.
    })
  }

  get feedback() {
    if (this.props.mode !== 'practice' || this.view.phase !== 'feedback' || !this.pending?.text) return []
    if (this.view.turn.visual?.kind !== 'story') return this.attempts.slice(-1)
    // An uninterrupted story has one review point. Keep the last attempt
    // at each picture here and the complete history for the report.
    const pictures = new Map<number, Attempt>()
    for (const attempt of this.attempts) {
      if (attempt.picture) pictures.set(attempt.picture, attempt)
    }
    return [...pictures.values()]
  }

  get reply() { return this.response }
  get useOnlineSpeech() { return this.online }
  feedbackRecording(review: TurnReview) {
    return review.recordingKey ? this.recordings[review.recordingKey] : undefined
  }
  setFeedbackBusy = (busy: boolean) => { this.feedbackBusy = busy }

  private deferRecording() {
    this.pending = this.untranscribed()
    this.addAttempt(this.pending)
    this.advance()
  }

  review(evidence: 'self' | 'human', result: 'yes' | 'again' | 'unsure') {
    const { phase, turn } = this.view
    if (phase !== 'review' || this.view.paused) return
    const outcome = result === 'unsure' ? 'Unobserved' : result === 'again' ? 'Try again'
      : this.helped ? 'With a hint' : 'Independent'
    // Confirming that a question was asked does not mark it correct.
    if (!(this.deviceScoring && this.view.take)) {
      this.manual = { turnId: turn.id, part: turn.part, evidence, outcome }
    }
    this.pending = this.untranscribed()
    this.addAttempt(this.pending)
    if (result === 'yes' && turn.visual?.kind === 'card' && turn.visual.asking && turn.expected) {
      this.response = turn.expected
      this.set({ phase: 'feedback', history: [...this.view.history, { name: this.role, text: this.response }] })
      void this.say(this.response, false, false)
    } else this.advance()
  }

  retry() {
    if (this.view.paused) return
    this.repair = true
    if (this.view.phase === 'review') {
      this.addAttempt(this.untranscribed())
      this.set({ take: undefined, draft: '' })
      this.beginTurn(false)
    } else if (this.view.phase === 'feedback' && this.view.retry) {
      this.generation++
      this.request?.abort()
      stopSpeaking()
      this.retried = true
      this.helped = true
      this.pending = undefined
      this.set({ ...initialTurn, recognised: undefined, tier: this.props.mode === 'practice' ? Math.min(3, this.view.tier + 1) : 0 })
      this.beginTurn(true)
    }
  }

  async submit(text = this.view.draft, recognised = false) {
    const { turn, phase, take } = this.view
    if ((phase !== 'turn' && phase !== 'review') || this.view.paused || !text.trim()) return
    this.generation++
    if (!this.engine) stopSpeaking()
    if (asksToRepeat(text)) {
      this.set({ draft: '', take: undefined, phase: 'turn' })
      this.replay()
      return
    }
    this.pending = {
      turnId: turn.id, part: turn.part, prompt: this.prompt, text: recognised ? text : text.trim().slice(0, 3000),
      seconds: take ? Math.min(3600, this.takeSeconds) : 0, input: take ? 'voice' : 'text',
      helped: this.helped, expected: turn.expected, words: turn.words,
    }
    this.addAttempt(this.pending)
    if (recognised) this.recognisedAt = performance.now()
    this.set({
      recognised: recognised ? this.view.history.length : undefined,
      history: [...this.view.history, { name: 'You', text: this.pending.text }],
      draft: '', speakingLine: undefined, spokenCaption: '', childCaption: '', hints: false,
    })
    await this.mark()
  }

  private async mark() {
    if (!this.pending) return
    const { turn, index } = this.view
    const practice = this.props.mode === 'practice'
    if (turn.visual?.kind === 'story' && this.turns[index + 1]?.visual?.kind === 'story') {
      return this.advance()
    }
    const generation = ++this.generation
    this.request = new AbortController()
    // Practice opens the card now. Neither a slow examiner reply nor a slow
    // score can block Next. Mocks keep only the in-role examiner exchange.
    this.set(practice ? { phase: 'feedback', voice: 'idle', retry: !this.retried } :
      { phase: 'marking', voice: 'thinking' })
    if (turn.visual?.kind === 'story') {
      if (!practice) this.advance()
      return
    }
    const { signal } = this.request
    const result = await callExaminer(this.pending, this.props.mode, this.online, signal)
      .catch(error => { if (!signal.aborted) throw error })
    if (!result) return
    if (generation !== this.generation) return
    if (result.offline && this.online) this.set({ notice: 'We’re using on-device feedback for now.' })
    // On-device strengths and examples are already on the card. Keep
    // conversations, picture exchanges and specific correction prompts.
    if (practice && (!this.online || result.offline) && !result.retry &&
      turn.role !== 'partner' && turn.visual?.kind !== 'card' && turn.visual?.kind !== 'difference') return
    const retry = !!result.retry && !this.retried
    this.response = result.feedback || (retry ? 'Could you try that once more?' : '')
    if (!this.response) {
      if (!practice) this.advance()
      return
    }
    this.set({
      phase: 'feedback', retry: practice ? !this.retried : retry,
      history: [...this.view.history, { name: this.role, text: this.response }],
    })
    if (!this.feedbackBusy) void this.say(this.response, false, false)
  }

  advance() {
    if (!this.pending || this.view.paused) return
    this.generation++
    this.request?.abort()
    stopSpeaking()
    const { turn, index, elapsed, take } = this.view
    const observation: Observation = this.manual ?? {
      turnId: turn.id, part: turn.part, evidence: 'local',
      outcome: localOutcome(this.pending),
    }
    if (this.repair || /\b(sorry|I mean|actually)\b/i.test(this.pending.text)) observation.repair = true
    if (this.props.scenarios) observation.habit = habit(turn)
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
    this.previewMs = 0
    if (freshTimer) this.phaseStart = this.elapsedMs
    if (celebrate) this.revealUntil = performance.now() + 2100
    this.helped = false
    this.retried = false
    this.set({
      ...initialTurn, index: target, turn: next, elapsed: freshTimer ? 0 : elapsed, celebrate,
      recognised: this.props.mode === 'practice' && this.view.phase === 'feedback' ? undefined : this.view.recognised,
    })
    this.beginTurn(true)
  }

  private async finish() {
    this.set({ phase: 'grading', voice: 'thinking', paused: false })
    const generation = ++this.generation
    this.request = new AbortController()
    let audio: string | undefined
    const finalTakes = this.answers.flatMap(answer => this.recordings[answer.turnId] ?? [])
    if (this.online && finalTakes.length) {
      try {
        audio = await asBase64(await audioSample(finalTakes))
      } catch {
        // Text evidence is still useful, but leave pronunciation unscored.
      }
    }
    if (generation !== this.generation) return
    const { level, mode, set, part, drill } = this.props
    const { signal } = this.request
    // The closing is never part of a learner's recording. The microphone
    // was released before grading, and the fixed closing needs no upload.
    const goodbye = mode === 'exam' && this.view.input !== 'text'
      ? speak(closing, this.speed).catch(() => undefined) : undefined
    const [report] = await Promise.all([
      evaluate(level, this.answers, this.online, signal, audio, mode)
        .catch(error => { if (!signal.aborted) throw error }),
      goodbye,
      // Await any outstanding per-attempt checks alongside the session review.
      // Each check has its own timeout and an immediate on-device fallback.
      Promise.all(this.attempts.map(attempt => attempt.pending)),
    ])
    if (generation !== this.generation || !report) return
    // In a local mock, marking can finish in the same render as recognition.
    // Let the last spoken answer appear before switching to the report.
    const remaining = 1500 - (performance.now() - this.recognisedAt)
    if (this.view.recognised !== undefined && remaining > 0) {
      await new Promise(resolve => window.setTimeout(resolve, remaining))
      if (generation !== this.generation) return
    }
    this.checks.abort()
    const turns = this.attempts.map(attempt => attempt.review)
    const evaluation = { ...report.evaluation, turns }
    this.handlers.onComplete({
      id: crypto.randomUUID(), date: new Date().toISOString(), level, mode, set, part, evaluation,
      observations: this.observations, variant: drill ? 'drill' : this.view.retell ? 'retell' : undefined,
      drillId: drill?.id, scenarioIds: this.props.scenarios?.map(item => item.id),
      seconds: Math.round(this.answers.reduce((sum, answer) => sum + answer.seconds, 0)),
    }, this.recordings, this.deviceScoring)
  }

  pause = () => {
    if (this.view.phase === 'checking') return this.cancelCheck()
    if (!this.started || this.view.paused) return
    this.cancel()
    this.checks.abort()
    this.set({ paused: true, voice: 'idle' })
  }

  async resume(input: Input, speed: number) {
    if (!this.view.paused) return
    this.checks = new AbortController()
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
      if (phase === 'feedback') {
        const card = this.view.turn.visual
        if (!this.response && card?.kind === 'card' && card.asking) return this.mark()
        if (this.response && this.props.mode === 'exam') await this.say(this.response, false, false)
        return
      }
      return this.mark()
    }
    await this.connect()
  }
}
