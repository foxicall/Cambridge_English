'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, ArrowRight, AudioLines, Captions, Check, ChevronDown, CircleHelp,
  Headphones, Keyboard, Lightbulb, Mic, Pause, Play, RotateCcw, Send, Sparkles,
  Square, Timer, Users, Volume2, X,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { SettingsButton } from '@/components/Header'
import ExamVisual from '@/components/illustrations'
import { type ExamProps, type Input, SpeakingSession } from './session'
import './stage.css'

const names = { flyers: 'A2 Flyers', key: 'A2 Key', preliminary: 'B1 Preliminary' }
const inputs = [
  { value: 'vad', label: 'Hands-free', icon: AudioLines },
  { value: 'ptt', label: 'Hold to talk', icon: Mic },
  { value: 'text', label: 'Type', icon: Keyboard },
] as const

type Props = { session: SpeakingSession }

function InputPicker({ input, choose }: { input: Input; choose: (value: Input) => void }) {
  return (
    <div role="group" aria-label="How would you like to answer?" className="sp-picker">
      {inputs.map(({ value, icon: Icon, label }) => (
        <button key={value} aria-pressed={input === value} onClick={() => choose(value)}>
          <Icon size={21} aria-hidden />{label}
        </button>
      ))}
      <button className="sp-partner" aria-pressed={input === 'partner'} onClick={() => choose('partner')}>
        <Users size={21} aria-hidden /> Practise with someone
      </button>
    </div>
  )
}

function SpeedPicker() {
  const { preferences, updatePreferences } = useStore()
  return (
    <label className="sp-speed">
      <Volume2 size={19} aria-hidden /> Voice speed
      <select value={preferences.speed} onChange={e => updatePreferences({
        speed: Number(e.target.value) as typeof preferences.speed,
      })}>
        <option value={0.85}>0.85× Slow</option>
        <option value={1}>1.0× Natural</option>
        <option value={1.1}>1.1× Exam pace</option>
      </select>
    </label>
  )
}

function Preflight({ session }: Props) {
  const { preferences, online, setOnline, configured } = useStore()
  const router = useRouter()
  const { level, part, mode, set } = session.props
  const { input, phase, checked, notice, retell } = session.snapshot()
  const check = input !== 'text' && input !== 'partner' && !checked
  const testing = phase === 'checking'
  const begin = () => session.start(configured && online, preferences.speed, preferences.captions)
  return (
    <>
      <header className="sp-top">
        <Link href={part ? '/practice' : '/'} className="icon-btn" aria-label="Go back"><ArrowLeft /></Link>
        <span>{names[level]} <span aria-hidden>·</span> {part ? 'Quick practice' : mode === 'exam' ? 'Real exam mode' : 'Practice mode'}</span>
        <SettingsButton />
      </header>
      <section className="sp-start sp-panel">
        <div className="sp-mic-art" aria-hidden>
          <Sparkles size={25} /><span>{input === 'text' ? <Keyboard /> : input === 'partner' ? <Users /> : checked ? <Check /> : <Mic />}</span><Sparkles size={17} />
        </div>
        <h1>{testing ? 'I’m listening…' : check ? 'Let’s check your mic' : 'Ready to begin?'}</h1>
        <p className="sp-instruction" role="status">
          {input === 'text' ? 'Read each question and type your answer.'
            : input === 'partner' ? 'Speak to a friend or grown-up. No microphone needed.'
            : checked ? input === 'vad' ? 'Just speak when it’s your turn. I’ll listen.' : 'Hold the mic or space bar while you speak.'
            : 'Say “Hello, Ms Clara!” for two seconds.'}
        </p>
        {testing ? (
          <div className="sp-meter" aria-label="Microphone volume" role="img"><div /></div>
        ) : (
          <InputPicker input={input} choose={choice => session.select(choice)} />
        )}
        {notice && <p className="sp-note" role="alert">{notice}</p>}
        <div className="sp-options">
          {part ? (
            <span>{session.names[part - 1]}</span>
          ) : (
            <label className="sp-set">
              <span className="sr-only">Choose a test set</span>
              <select value={set} disabled={testing} onChange={e => router.replace(`/exam/${level}?mode=${mode}&set=${e.target.value}`)}>
                {[1, 2, 3].map(n => <option key={n} value={n}>Test set {n}</option>)}
              </select>
            </label>
          )}
          <SpeedPicker />
        </div>
        {session.turns.some(turn => turn.visual) && mode === 'practice' && (
          <label className="sp-extra">
            <input type="checkbox" checked={retell} onChange={e => session.retell(e.target.checked)} />
            <span>Listen and retell · Audio descriptions</span>
          </label>
        )}
        {configured && input !== 'partner' && (
          <label className="sp-opt-in">
            <input type="checkbox" checked={online} onChange={e => setOnline(e.target.checked)} />
            <span><strong>Grown-ups only</strong> · I agree to send speech and typed answers to OpenAI for a live conversation and feedback this visit.</span>
          </label>
        )}
        {testing ? (
          <button className="secondary sp-start-action" onClick={() => session.cancelCheck()}><X /> Cancel check</button>
        ) : (
          <button className="primary sp-start-action" onClick={check ? () => session.check() : begin}>
            {check ? <><Mic /> Check microphone</> : <>{mode === 'exam' ? 'Start exam' : 'Start practice'} <ArrowRight /></>}
          </button>
        )}
        <div className="sp-privacy">
          {input === 'partner' || input === 'text' ? <span>Your microphone will stay off.</span> :
            <span>{!online && 'Listen back and check your answer. '}Recordings stay in memory until you leave.</span>}
          {!configured && <details>
            <summary>On-device mode <CircleHelp size={16} aria-hidden /></summary>
            For live AI conversation, a grown-up can set <code>OPENAI_API_KEY</code> in the server’s <code>.env.local</code> file and restart the app. You can practise here without a key.
          </details>}
        </div>
      </section>
    </>
  )
}

function BreakDialog({ session }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { preferences } = useStore()
  const [input, choose] = useState(session.snapshot().input)
  const { phase, notice } = session.snapshot()
  const resume = () => session.resume(input, preferences.speed)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog ref={dialog} aria-labelledby="sp-break-title" className="sp-dialog sp-panel" onCancel={e => {
      e.preventDefault()
      void resume()
    }}>
      <Pause className="sp-break-icon" aria-hidden />
      <h2 id="sp-break-title">Take a little break</h2>
      <p>Your microphone and timer are off. Leaving now will end this session without saving.</p>
      {notice && <p className="sp-note">{notice}</p>}
      {phase !== 'grading' && (
        <>
          <InputPicker input={input} choose={choose} />
          <SpeedPicker />
        </>
      )}
      <div className="sp-row">
        <Link href={session.props.part ? '/practice' : '/'} onClick={() => session.dispose()} className="secondary">End session</Link>
        <button className="primary" onClick={resume}><Play size={19} /> Resume</button>
      </div>
    </dialog>
  )
}

function Speaker({ session }: Props) {
  const { voice, phase, input } = session.snapshot()
  const talking = voice === 'speaking'
  const recording = voice === 'recording'
  const thinking = voice === 'thinking'
  const status = phase === 'connecting' ? 'Getting ready…'
    : phase === 'grading' ? 'Making your report…'
    : phase === 'review' ? 'Listen to your answer'
    : thinking ? 'Thinking…'
    : talking ? `${session.role} is speaking`
    : phase === 'feedback' ? 'Your turn is complete'
    : recording ? 'Recording your voice'
    : input === 'vad' ? 'Your turn · Listening' : 'Your turn'
  const Icon = talking ? Volume2 : recording ? Mic : input === 'text' ? Keyboard : Headphones
  return (
    <div className="sp-speaker" data-state={voice} role="status">
      <div aria-hidden className="sp-orb"><Icon size={24} /></div>
      <strong>{status}</strong>
      <span aria-hidden className="sp-waves">{[1, 2, 3, 4, 5, 6, 7].map(i => <i key={i} />)}</span>
    </div>
  )
}

function Transcript({ session }: Props) {
  const { history, childCaption, spokenCaption, voice } = session.snapshot()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = box.current!
    node.scrollTop = node.scrollHeight
  }, [history, childCaption, spokenCaption])
  return (
    <div className="sp-transcript" role="log" aria-label="Live captions" aria-live="polite" ref={box} tabIndex={0}>
      {history.map(({ name, text }, i) => {
        const current = i === history.length - 1
        return (
          <p key={i} className={current ? 'sp-current' : undefined}>
            <b>{name}</b> {current && spokenCaption && voice === 'speaking' ? spokenCaption : text}
          </p>
        )
      })}
      {childCaption && <p><b>You</b> {childCaption}</p>}
    </div>
  )
}

function Take({ blob }: { blob: Blob }) {
  const player = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const audio = player.current!
    const url = URL.createObjectURL(blob)
    audio.src = url
    return () => {
      audio.pause()
      URL.revokeObjectURL(url)
    }
  }, [blob])
  return <audio controls ref={player} aria-label="Listen to your recording" />
}

function Review({ session }: Props) {
  const { take, turn } = session.snapshot()
  const [reviewer, setReviewer] = useState<'self' | 'human'>(take ? 'self' : 'human')
  const [transcribe, setTranscribe] = useState(false)
  if (transcribe) return <AnswerBox session={session} />
  const question = turn.visual?.kind === 'card' && turn.visual.asking ? 'Did you ask for the missing detail?'
    : turn.visual?.kind === 'difference' ? 'Did you explain what changed?'
    : turn.visual?.kind === 'story' ? 'Did you tell this part of the story?'
    : 'Was your answer clear to the listener?'
  return (
    <div className="sp-review">
      {take && <div className="sp-row"><Take blob={take} /></div>}
      <label>Checked by
        <select value={reviewer} onChange={e => setReviewer(e.target.value === 'self' ? 'self' : 'human')}>
          <option value="self">Me · Self-review</option>
          <option value="human">My listener · Human review</option>
        </select>
      </label>
      <p>{question}</p>
      <div className="sp-row">
        <button className="primary" onClick={() => session.review(reviewer, 'yes')}>Yes <Check size={19} /></button>
        <button className="secondary" onClick={() => session.retry()}>Try again</button>
        <button className="sp-quiet" onClick={() => session.review(reviewer, 'again')}>Practise later</button>
        <button className="sp-quiet" onClick={() => session.review(reviewer, 'unsure')}>Not sure</button>
      </div>
      {take && <button className="sp-quiet" onClick={() => setTranscribe(true)}>Type what I said</button>}
    </div>
  )
}

function AnswerBox({ session }: Props) {
  const { draft, take, phase, index } = session.snapshot()
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer:coarse)').matches) field.current?.focus({ preventScroll: true })
  }, [index, phase])
  const label = take ? 'Type what you said' : 'Type your answer'
  return (
    <>
      {take && <div className="sp-row"><Take blob={take} /><button className="secondary" onClick={() => session.retry()}>
        <RotateCcw size={19} /> Retry
      </button></div>}
      <form className="sp-answer" onSubmit={e => { e.preventDefault(); void session.submit() }}>
        <textarea aria-label={label} placeholder={label + '…'} ref={field} rows={2} maxLength={3000} value={draft}
          onChange={e => session.edit(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              void session.submit()
            }
          }} />
        <button className="primary" aria-label="Send answer" disabled={!draft.trim()}><Send size={23} /></button>
      </form>
    </>
  )
}

function VoiceInput({ session }: Props) {
  const { input, voice } = session.snapshot()
  const hold = input === 'ptt'
  const recording = voice === 'recording'
  const label = hold ? recording ? 'Release to send' : 'Hold to talk'
    : recording ? 'I’m done' : voice === 'speaking' ? 'My turn' : voice === 'listening' ? 'Pause mic' : 'Listen'
  return (
    <div className="sp-row">
      <button className="primary sp-talk" aria-keyshortcuts={hold ? 'Space' : undefined}
        disabled={voice === 'thinking'} aria-pressed={hold ? recording : undefined}
        onPointerDown={e => {
          if (hold && e.isPrimary && e.button === 0) {
            e.currentTarget.setPointerCapture(e.pointerId)
            session.press()
          }
        }}
        onLostPointerCapture={() => session.release()}
        onPointerUp={() => session.release()}
        onPointerCancel={() => session.release()}
        onContextMenu={e => { if (hold) e.preventDefault() }}
        onClick={e => { if (!hold || !e.detail) session.toggleMic() }}>
        {recording ? <Square size={20} /> : <Mic size={24} />} {label}
      </button>
      <button className="secondary" onClick={() => session.typeInstead()} aria-label="Type instead"><Keyboard size={21} /> Type</button>
    </div>
  )
}

function Controls({ session }: Props) {
  const { phase, turn, retry, input, voice, hints, captions, index } = session.snapshot()
  const { preferences } = useStore()
  const isFinal = index === session.turns.length - 1
  const canAnswer = phase === 'turn' || phase === 'review'
  return (
    <div className="sp-controls">
      <Speaker session={session} />
      {captions && <Transcript session={session} />}
      {canAnswer && (hints || session.cue) && (
        <div role="status" className="sp-help">
          {session.cue && <p>{session.cue}</p>}
          {hints && (
            <div id="sp-starters">
              <p>{turn.starters.join('  •  ')}</p>
              <strong>{turn.words.join('  ·  ')}</strong>
            </div>
          )}
        </div>
      )}
      {canAnswer && (
        phase === 'review' ? <Review session={session} /> :
        input === 'partner' ? <button className="primary" onClick={() => session.partnerDone()}>I’m done <Check size={20} /></button> :
        input === 'text' ? <AnswerBox session={session} /> : <VoiceInput session={session} />
      )}
      {phase === 'feedback' && (
        <div className="sp-row">
          {retry && <button className="primary" onClick={() => session.retry()}><RotateCcw size={19} /> Try again</button>}
          <button className={retry ? 'secondary' : 'primary'} onClick={() => session.advance()}>
            {isFinal ? 'See my report' : 'Next'} <ArrowRight size={20} />
          </button>
        </div>
      )}
      <div className="sp-actions">
        {phase === 'turn' && (
          <button onClick={() => session.replay()} disabled={voice === 'recording' || voice === 'thinking'} aria-keyshortcuts="R">
            <RotateCcw size={19} /> Say that again
          </button>
        )}
        {canAnswer && session.props.mode === 'practice' && (
          <button onClick={() => session.hints()} aria-expanded={hints} aria-keyshortcuts="H">
            <Lightbulb size={20} /> Help me start {hints && <ChevronDown size={16} />}
          </button>
        )}
        {!preferences.captions && (
          <button aria-label="Captions" aria-pressed={captions} onClick={() => session.captions()}>
            <Captions size={23} />
          </button>
        )}
      </div>
    </div>
  )
}

function Stage({ session }: Props) {
  const { phase, turn, paused, notice, celebrate, index } = session.snapshot()
  const { mode } = session.props
  const seconds = session.timeLeft
  const timed = mode === 'exam' || turn.visual?.kind === 'photo'
  const ready = phase !== 'grading' && phase !== 'connecting'
  const title = session.names[turn.part - 1]
  return (
    <>
      <header className="sp-top">
        <span className="sp-part">Part {turn.part} of {session.names.length}</span>
        {timed && <span className="sp-clock" role="timer"><Timer size={18} />
          {seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : 'Finish your turn'}
        </span>}
        <button className="icon-btn" onClick={session.pause} aria-keyshortcuts="Escape" aria-label="Pause or end session">
          <Pause size={23} />
        </button>
      </header>
      {ready ? (
        <section className="sp-board">
          <h1>{title}</h1>
          {session.snapshot().retell && <p>Listen and retell · Audio descriptions</p>}
          <div className="sp-progress" role="progressbar" aria-label="Question" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={session.turns.length}>
            <div style={{ width: (index + 1) / session.turns.length * 100 + '%' }} />
          </div>
          {turn.visual && <div className="sp-visual"><ExamVisual turn={turn} mock={mode === 'exam'} /></div>}
          <div className={turn.visual ? 'sp-panel sp-task' : 'sp-panel sp-task sp-no-picture'}>
            {!paused && <Controls session={session} />}
          </div>
          {notice && <p role="status" className="sp-note">{notice}</p>}
        </section>
      ) : (
        <section className="sp-busy sp-panel"><h1>{phase === 'grading' ? 'Well done!' : 'Let’s begin'}</h1><Speaker session={session} /></section>
      )}
      {celebrate && <p role="status" className="sp-celebrate"><Sparkles size={24} /> Part {turn.part - 1} complete!</p>}
      {paused && <BreakDialog session={session} />}
    </>
  )
}

export default function ExamStage(props: ExamProps) {
  const { preferences } = useStore()
  const [session] = useState(() => new SpeakingSession(props, preferences))
  const view = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot)
  const root = useRef<HTMLElement>(null)
  useEffect(() => { session.setCompletion(props.onComplete) }, [session, props.onComplete])
  useEffect(() => {
    session.watchLevel(value => root.current?.style.setProperty('--voice-level', String(Math.max(0, Math.min(1, value)))))
    const clock = window.setInterval(session.tick, 250)
    function keydown(event: KeyboardEvent) {
      if (session.snapshot().paused || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'Escape') {
        if (!document.querySelector('dialog[open]')) {
          event.preventDefault()
          session.pause()
        }
        return
      }
      if (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable=true]')) return
      if (event.key.toLowerCase() === 'r' && !event.repeat) session.replay()
      if (event.key.toLowerCase() === 'h' && !event.repeat) session.hints()
      if (event.code === 'Space' && session.snapshot().input === 'ptt' && session.snapshot().phase === 'turn') {
        if (event.target instanceof Element && event.target.closest('a,button:not(.sp-talk),[role=button]')) return
        event.preventDefault()
        if (!event.repeat) session.press()
      }
    }
    function keyup(event: KeyboardEvent) {
      if (event.code === 'Space') session.release()
    }
    function visibility() {
      if (document.hidden) session.pause()
    }
    function leave(event: BeforeUnloadEvent) {
      if (session.started && !session.snapshot().paused) {
        event.preventDefault()
        event.returnValue = true
      }
    }
    function blur() { session.release() }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('keydown', keydown)
    window.addEventListener('keyup', keyup)
    window.addEventListener('blur', blur)
    window.addEventListener('beforeunload', leave)
    window.addEventListener('pagehide', session.pause)
    return () => {
      session.dispose()
      clearInterval(clock)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('keyup', keyup)
      window.removeEventListener('blur', blur)
      window.removeEventListener('beforeunload', leave)
      window.removeEventListener('pagehide', session.pause)
    }
  }, [session])
  return (
    <main className="sp" ref={root}>
      {view.phase === 'ready' || view.phase === 'checking' ? <Preflight session={session} /> : <Stage session={session} />}
    </main>
  )
}
