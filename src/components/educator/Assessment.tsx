'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowRight, AudioLines, ChevronLeft, FileText, Mic, RotateCcw, Square, Upload, X } from 'lucide-react'
import ExamVisual from '@/components/illustrations'
import InstantFeedback from '@/components/insights/InstantFeedback'
import Report from '@/components/insights/Report'
import { selection } from '@/lib/drills'
import { getExam, mockTurns, setNumbers } from '@/lib/exam'
import { scoringNames } from '@/lib/gemini/models'
import type { EducatorScorer } from '@/lib/gemini/client'
import { levels, rules } from '@/lib/rules'
import { localEvaluation, localTurn } from '@/lib/scoring/local'
import type { Answer, Level, Mode, Session, Turn, TurnReview } from '@/lib/types'
import { recordLocal } from '@/lib/voice/audio'
import { displayLevel, SpeechLevel } from '@/lib/voice/levels'
import css from './assessment.module.css'

type Props = { scorer: EducatorScorer; onExit: () => void }
type Plan = { level: Level; set: number; mode: Mode; turns: Turn[]; drillId?: string }
type Attempt = { answer: Answer; blob?: Blob; review: TurnReview }
type Format = 'single' | 'drill' | 'part' | 'exam'

function Setup({ start }: { start: (plan: Plan) => void }) {
  const [level, setLevel] = useState<Level>('flyers')
  const [set, chooseSet] = useState(1)
  const [part, choosePart] = useState(1)
  const [format, setFormat] = useState<Format>('single')
  const [index, chooseQuestion] = useState(0)
  const exam = getExam(level, set)
  const drill = format === 'drill'
  const mock = format === 'exam'
  const pool = drill ? selection(level) : mock ? mockTurns(exam) : exam.turns.filter(t => t.part === part)
  const single = format === 'single' || drill
  const turns = single ? [pool[index]] : pool
  const rule = rules[level]
  return <form className={css.panel} onSubmit={event => {
    event.preventDefault()
    start({ level, set, mode: mock ? 'exam' : 'practice', turns, drillId: drill ? turns[0].id : undefined })
  }}>
    <h1>Choose a speaking task</h1>
    <p>Use your own voice or a recording you have permission to review from another adult.</p>
    <div className={css.controls}>
      <label>Level
        <select aria-label="Level" value={level} onChange={event => {
          setLevel(event.target.value as Level)
          chooseSet(1)
          choosePart(1)
          chooseQuestion(0)
        }}>
          {levels.map(id => <option key={id} value={id}>{rules[id].label}</option>)}
        </select>
      </label>
      <label>Assessment
        <select aria-label="Assessment" value={format} onChange={event => {
          setFormat(event.target.value as Format)
          chooseQuestion(0)
        }}>
          <option value="single">Single question</option>
          <option value="drill">Quick drill</option>
          <option value="part">One part</option>
          <option value="exam">Full mock exam</option>
        </select>
      </label>
      {!drill && <label>Test set
        <select aria-label="Test set" value={set} onChange={event => { chooseSet(Number(event.target.value)); chooseQuestion(0) }}>
          {setNumbers(level).map(n => <option key={n} value={n}>{n} · {getExam(level,n).title}</option>)}
        </select>
      </label>}
      {!drill && !mock && <label>Part
        <select aria-label="Part" value={part} onChange={event => { choosePart(Number(event.target.value)); chooseQuestion(0) }}>
          {rule.partNames.map((name,i) => <option key={name} value={i + 1}>{i + 1} · {name}</option>)}
        </select>
      </label>}
      {single && <label className={css.wide}>Question
        <select aria-label="Question" value={index} onChange={event => chooseQuestion(Number(event.target.value))}>
          {pool.map((t,i) => <option key={t.id} value={i}>{i + 1} · {t.prompt}</option>)}
        </select>
      </label>}
    </div>
    <div className={css.preview}>
      <strong>{single ? 'Prompt' : turns.length + ' questions'}</strong>
      <p>{mock ? 'Review each recording as you go. All scores stay hidden until you finish the paper.' :
        turns.length > 1 && turns[0].visual?.kind === 'story' ? 'Finish the story before reviewing the individual pictures.' :
          turns[0].prompt}</p>
    </div>
    <button type="submit" className="primary">Start assessment <ArrowRight size={19} aria-hidden/></button>
  </form>
}

const audioTypes: Record<string, string> = {
  webm: 'audio/webm', ogg: 'audio/ogg', oga: 'audio/ogg', mp4: 'audio/mp4', m4a: 'audio/mp4', wav: 'audio/wav',
}

function audioFile(file: File) {
  const mime = file.type.split(';')[0].toLowerCase()
  const type = mime === 'audio/x-m4a' || mime === 'audio/m4a' ? 'audio/mp4' : mime === 'audio/x-wav' ? 'audio/wav' :
    mime || audioTypes[file.name.split('.').pop()!.toLowerCase()]
  if (!file.size || file.size > 12_000_000 || !Object.values(audioTypes).includes(type)) return
  // Keep only the bytes and type. A source file name can contain personal details.
  return file.slice(0, file.size, type)
}

function duration(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

type InputProps = {
  turnId: string
  captions?: EducatorScorer['captions']
  cloud: boolean
  pending: boolean
  submit: (text: string, seconds: number, blob?: Blob, onTranscript?: (text:string)=>void) => void
}

// Cancelling a recording discards it. An explicit Stop keeps the take for
// private playback. Leaving the page never submits a recording.
function ResponseInput({ cloud, pending, submit, captions, turnId }: InputProps) {
  const [transcript, setTranscript] = useState('')
  const [caption, setCaption] = useState('')
  const [captionFailed, setCaptionFailed] = useState(false)
  const stop = useRef<AbortController | null>(null)
  const live = useRef<AbortController | null>(null)
  const [blob, setBlob] = useState<Blob>()
  const [status, setStatus] = useState<'idle' | 'opening' | 'recording'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const player = useRef<HTMLAudioElement>(null)
  const meter = useRef<HTMLMeterElement>(null)
  const seconds = useRef(0)
  const capturing = status !== 'idle'

  useEffect(() => {
    const audio = player.current
    if (!audio || !blob) return
    const url = URL.createObjectURL(blob)
    audio.src = url
    return () => {
      audio.pause()
      audio.removeAttribute('src')
      URL.revokeObjectURL(url)
    }
  }, [blob])

  useEffect(() => {
    function discard() {
      live.current?.abort()
      live.current = null
      const task = active.current
      active.current = null
      task?.abort()
    }
    function hide() {
      player.current?.pause()
      live.current?.abort()
      if (!active.current) return
      discard()
      setStatus('idle')
      setError('Recording stopped when you left the page. Please record again.')
    }
    function visibility() { if (document.hidden) hide() }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', hide)
    return () => {
      discard()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', hide)
    }
  }, [])

  function reset(recording?: Blob) {
    live.current?.abort()
    setCaption('')
    setCaptionFailed(false)
    if (cloud) setTranscript('')
    setBlob(recording)
    setError('')
    seconds.current = 0
    setElapsed(0)
  }

  async function record() {
    if (active.current || pending) return
    reset()
    const task = new AbortController()
    active.current = task
    const finish = stop.current = new AbortController()
    const stream = live.current = new AbortController()
    let preview: ReturnType<NonNullable<EducatorScorer['captions']>> | undefined
    setStatus('opening')
    const volume = new SpeechLevel()
    let length = 0
    try {
      const take = await recordLocal(task.signal, 300, () => {
        if (active.current === task) setStatus('recording')
      }, (rms, frameTime) => {
        if (active.current !== task) return
        volume.add(rms, frameTime)
        if (meter.current) meter.current.value = Math.round(100 * displayLevel(rms))
        length += frameTime
        if (Math.floor(length) !== seconds.current) {
          seconds.current = Math.floor(length)
          setElapsed(seconds.current)
        }
      }, finish.signal, captions ? (samples, rate) => {
        if (stream.signal.aborted) return
        try {
          preview ??= captions(turnId, stream.signal, setCaption, () => setCaptionFailed(true))
          preview.push(samples, rate)
        } catch {
          stream.abort()
          setCaptionFailed(true)
        }
      } : undefined)
      if (active.current !== task) return
      preview?.finish()
      if (!volume.heard) {
        stream.abort()
        setError('No clear speech reached the microphone. Check your input and record again.')
        return
      }
      seconds.current = length
      setBlob(take)
    } catch (failure) {
      stream.abort()
      if (active.current === task && (!task.signal.aborted || length > 0))
        setError(failure instanceof Error ? failure.message : 'Could not record. Check microphone access and try again.')
    } finally {
      if (active.current === task) {
        active.current = null
        setStatus('idle')
      }
    }
  }

  return <form className={css.response} onSubmit={event => {
    event.preventDefault()
    if (capturing || pending || (cloud ? !blob : !transcript.trim())) return
    player.current?.pause()
    submit(transcript.trim(), blob ? seconds.current : 0, blob, setTranscript)
  }}>
    <div className={css.label}><AudioLines size={20} aria-hidden/> Adult recording</div>
    {capturing ? <>
      <p role="status">{status === 'opening' ? 'Allow microphone access to start.' : 'Recording · up to 5 minutes'}</p>
      {status === 'recording' && <div className={css.level}>
        <meter ref={meter} aria-label="Microphone volume" min={0} max={100} value={0}/>
        <strong>{duration(elapsed)}</strong>
      </div>}
      <button type="button" className="secondary" onClick={() => status === 'recording' ? stop.current?.abort() : active.current?.abort()}>
        <Square size={16} fill="currentColor" aria-hidden/>{status === 'recording' ? 'Stop recording' : 'Cancel'}
      </button>
    </> : blob ? <>
      <audio ref={player} aria-label="Preview recording" controls preload="metadata"
        onLoadedMetadata={event => {
          const length = event.currentTarget.duration
          if (Number.isFinite(length)) seconds.current = Math.min(3600, length)
        }}
        onError={() => setError('This browser can’t play this file. Choose a different recording or record here.')}/>
      <button type="button" className={css.link} disabled={pending} onClick={() => reset()}>
        <X aria-hidden size={18}/> Remove recording
      </button>
    </> : <>
      <div className={css.actions}>
        <button type="button" disabled={pending} className="secondary" onClick={record}>
          <Mic size={18} aria-hidden/> Record answer
        </button>
        <button type="button" disabled={pending} className="secondary" onClick={() => file.current?.click()}>
          <Upload size={18} aria-hidden/> Choose audio
        </button>
      </div>
      <input type="file" ref={file} hidden aria-label="Audio file"
        accept="audio/webm,audio/mp4,audio/m4a,audio/ogg,audio/wav,.m4a,.webm,.mp4,.ogg,.wav"
        onChange={event => {
          const selected = event.target.files?.[0]
          event.target.value = ''
          if (!selected) return
          const recording = audioFile(selected)
          if (recording) reset(recording)
          else setError('Choose a WebM, MP4, M4A, Ogg or WAV audio file up to 12 MB.')
        }}/>
      <p>WebM, MP4, M4A, Ogg or WAV · up to 12 MB</p>
    </>}
    {error && <p className={css.error} role="alert">{error}</p>}
    {captions && !transcript && (capturing || caption || captionFailed) && <div className={css.preview}>
      <strong>Gemini Transcribe Live 1 · Preview</strong>
      <p role="status">{captionFailed ? 'Live captions are unavailable. You can still submit the complete recording.' :
        caption || (capturing ? 'Waiting for speech…' : 'No caption received.')}</p>
    </div>}
    {cloud && transcript && <div className={css.preview}>
      <strong>Transcribed by Gemini Transcribe 1</strong>
      <p>{transcript}</p>
    </div>}
    {!cloud && <label>Transcript
      <textarea value={transcript} maxLength={3000} rows={3} required disabled={pending}
        placeholder="Enter the answer for an on-device estimate."
        onChange={event => setTranscript(event.target.value)}/>
    </label>}
    <p>{cloud ? 'Review sends the complete recording to Gemini Transcribe 1. Gemini 4 then checks the audio and exact words against the task. Leave out private details.' :
      'Your transcript is assessed on this device. Audio is for playback only.'}</p>
    <button className="primary" type="submit" disabled={capturing || pending || (cloud ? !blob : !transcript.trim())}>
      Review recording <ArrowRight size={18} aria-hidden/>
    </button>
  </form>
}

export default function Assessment({ scorer: initialScorer, onExit }: Props) {
  const [scorer, setScorer] = useState(initialScorer)
  const [plan, start] = useState<Plan>()
  const [history, setHistory] = useState<Attempt[]>([])
  const [index, chooseTurn] = useState(0)
  const [reviewing, setReviewing] = useState(false)
  const [pending, setPending] = useState<'turn' | 'session'>()
  const [failure, setFailure] = useState('')
  const [local, setLocal] = useState(false)
  const [session, setSession] = useState<Session>()
  const request = useRef<AbortController | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const cloud = !local && scorer.kind !== 'local'
  // Keep each attempt in the private review. The session rubric uses only the
  // latest answer per question, in the order the questions were presented.
  const attempts = [...new Map(history.map(item => [item.answer.turnId, item])).values()]
  const turn = plan?.turns[index]
  const mock = plan?.mode === 'exam'
  const last = !!plan && attempts.length === plan.turns.length

  function cancel() {
    request.current?.abort()
    request.current = null
    setPending(undefined)
  }

  useEffect(() => {
    function hide() {
      if (!request.current) return
      cancel()
      setFailure('Review stopped when you left the page. You can try again.')
    }
    function visibility() { if (document.hidden) hide() }
    window.addEventListener('pagehide', hide)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      request.current?.abort()
      request.current = null
      window.removeEventListener('pagehide', hide)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])

  useEffect(() => {
    if (session) window.scrollTo(0,0)
    else if (plan) heading.current?.focus()
  }, [plan, index, reviewing, session])

  if (session) {
    const recordings: Record<string, Blob> = {}
    for (const {review, blob} of history) if (blob && review.recordingKey) recordings[review.recordingKey] = blob
    return <Report professional online={false} session={session} recordings={recordings} onFinish={onExit}/>
  }

  function begin(kind: 'turn' | 'session') {
    const call = new AbortController()
    request.current = call
    setPending(kind)
    setFailure('')
    return call
  }

  function finish(call: AbortController, error?: unknown) {
    if (request.current !== call) return
    request.current = null
    setPending(undefined)
    if (error) setFailure(error instanceof Error ? error.message : 'Review unavailable. Please try again.')
  }

  async function submit(text: string, seconds: number, blob?: Blob, onTranscript?: (text:string)=>void) {
    if (!plan || !turn || request.current) return
    const answer: Answer = {
      turnId: turn.id, prompt: turn.prompt, part: turn.part, words: turn.words, helped: false,
      text, input: blob ? 'voice' : 'text', seconds,
    }
    const call = begin('turn')
    try {
      const review = local ? localTurn(plan.level,answer) :
        await scorer.turn(plan.level,plan.mode,answer,blob,call.signal,onTranscript)
      if (call.signal.aborted) return
      if (!review.said || review.score === null) throw Error('There was no clear answer to assess. Please try again.')
      const next = plan.turns[index + 1]
      const storyContinues = turn.visual?.kind === 'story' && next?.visual?.kind === 'story'
      const recordingKey = blob ? 'clip-' + history.length : undefined
      setHistory([...history, {answer:{...answer,text:review.said}, blob, review:{...review,recordingKey}}])
      if (!next || (!mock && (!storyContinues || last))) setReviewing(true)
      else chooseTurn(index + 1)
      finish(call)
    } catch (error) { finish(call,error) }
  }

  async function report() {
    if (!plan || request.current) return
    const {level, mode, set, drillId} = plan
    const answers = attempts.map(item => item.answer)
    const call = begin('session')
    try {
      const result = local ? localEvaluation(level,answers) :
        await scorer.session(level,mode,answers,attempts.map(item => item.blob),call.signal)
      if (call.signal.aborted) return
      setSession({
        level, mode, set, drillId, variant: drillId ? 'drill' : undefined, part: mock ? undefined : answers[0].part,
        seconds: answers.reduce((sum,item) => sum + item.seconds, 0),
        date: new Date().toISOString(), id: crypto.randomUUID(),
        evaluation: { ...result, turns: history.map(item => item.review) },
      })
      finish(call)
    } catch (error) { finish(call,error) }
  }

  function retry() {
    setFailure('')
    setReviewing(false)
  }

  return <main className={css.workspace}>
    <div className={css.bar}>
      <button className={css.link} onClick={() => { cancel(); onExit() }}>
        <ChevronLeft size={20} aria-hidden/> Exit assessment
      </button>
      <span className={css.badge}>{!cloud ? 'On-device estimate' : scoringNames[scorer.model] +
        (scorer.kind === 'server' ? ' · Server' : ' · Your key')}</span>
    </div>
    {!plan || !turn ? <Setup start={start}/> : <>
      <header className={css.header}>
        <p>{rules[plan.level].label} · {mock ? 'Full mock exam' : plan.drillId ? 'Quick drill' : 'Part ' + turn.part}</p>
        <h1 tabIndex={-1} ref={heading}>
          {reviewing ? mock ? 'All answers received' : 'Answer review' : rules[plan.level].partNames[turn.part-1]}
        </h1>
        <div className={css.track}>
          <progress value={index+1} max={plan.turns.length} aria-label="Question number"/>
          <span>{index+1} of {plan.turns.length}</span>
        </div>
      </header>
      <div className={css.panel}>
        {reviewing ? <>
          {mock ? <p>Open the report to see all scores and the full rubric.</p> :
            <Review attempts={attempts} plan={plan} disabled={!!pending} selected={index} choose={chooseTurn}/>}
          {last && cloud && <p>For the full rubric, Gemini reviews the transcripts and audio together. Long recordings may be sampled.</p>}
          <div className={css.actions}>
            {!mock && <button className="secondary" disabled={!!pending} onClick={retry}>
              <RotateCcw size={17} aria-hidden/> Try again
            </button>}
            {last ? <button className="primary" disabled={!!pending} onClick={report}>
              <FileText size={19} aria-hidden/> View report
            </button> : <button className="primary" onClick={() => { chooseTurn(index + 1); setReviewing(false) }}>
              Next question <ArrowRight size={18} aria-hidden/>
            </button>}
          </div>
        </> : <>
          <div className={css.prompt} key={turn.id}>
            <div className={css.label}>{turn.role === 'partner' ? 'Partner' : 'Examiner'}</div>
            {turn.partnerSpeech && <p>{turn.partnerSpeech}</p>}
            <p>{turn.prompt}</p>
            {(turn.visual || turn.cover) && <ExamVisual turn={turn} mock={mock}/>}
          </div>
          <ResponseInput key={'response-' + turn.id} turnId={turn.id} captions={cloud ? scorer.captions : undefined}
            cloud={cloud} pending={!!pending} submit={submit}/>
        </>}
        {pending && <div className={css.status}>
          <p role="status">{pending === 'session' ? 'Preparing the full report…' : cloud ? 'Transcribing and checking the recording…' : 'Reviewing the answer…'}</p>
          <button className={css.link} onClick={cancel}>Cancel review</button>
        </div>}
        {failure && <div className={css.error} role="alert">
          <p>{failure}</p>
          {cloud && <div className={css.recovery}>
            {scorer.model !== 'gemini-helium' && <button className={css.link} onClick={() => {
              setScorer(scorer.withModel('gemini-helium'))
              setFailure('')
            }}>Switch to Gemini Helium</button>}
            <button className={css.link} onClick={() => { setLocal(true); setFailure('') }}>
              Use on-device estimate
            </button>
          </div>}
        </div>}
      </div>
    </>}
  </main>
}

function Review({ attempts, plan, disabled, selected, choose }: {
  attempts: Attempt[]; plan: Plan; disabled: boolean; selected: number; choose: (index:number) => void
}) {
  const {review, blob} = attempts[selected]
  const picture = plan.turns[selected].visual
  return <>
    {picture?.kind === 'story' && attempts.length > 1 && <label>Story picture
      <select aria-label="Story picture" disabled={disabled} value={selected} onChange={e => choose(Number(e.target.value))}>
        {plan.turns.map((turn,i) => turn.visual?.kind === 'story' &&
          <option key={turn.id} value={i}>Picture {turn.visual.active}</option>)}
      </select>
    </label>}
    <p className={css.question}>{review.prompt}</p>
    <InstantFeedback professional level={plan.level} review={review} recording={blob} online={false} disabled={disabled}/>
  </>
}
