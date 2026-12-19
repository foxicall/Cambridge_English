'use client'

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, ArrowRight, AudioLines, Captions, Check, ChevronDown, CircleHelp,
  Headphones, Keyboard, Lightbulb, Mic, Pause, Play, RotateCcw, Send, Sparkles,
  Square, Timer, Users, Volume2,
} from 'lucide-react'
import { findDrill } from '@/lib/drills'
import { setNumbers } from '@/lib/exam'
import { rules } from '@/lib/rules'
import { supportsBrowserSpeech } from '@/lib/voice'
import { useStore } from '@/lib/store'
import { MicCheck, TestMyMic } from '@/components/MicCheck'
import DeviceTranscript from '@/components/DeviceTranscript'
import { SettingsButton } from '@/components/Header'
import ExamVisual from '@/components/illustrations'
import InstantFeedback from '@/components/insights/InstantFeedback'
import { closing, type ExamProps, type Input, SpeakingSession } from './session'
import './stage.css'

const phases = {
  description: 'Describe', comparison: 'Compare', response: 'Respond', discussion: 'Discuss',
  decision: 'Decide', reaction: 'React', longTurn: 'Long turn', comment: 'Comment', followup: 'Follow-up',
}

function clockTime(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

const providers = {
  realtime: 'Live AI conversation',
  http: 'AI speech recognition',
  browser: 'Browser speech recognition',
  local: 'Record and review',
}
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

function ExamPlan({ session }: Props) {
  const { level } = session.props
  const { pair, group, durations, partTimes } = rules[level]
  return (
    <details className="sp-plan">
      <summary><Timer aria-hidden size={18} /> {session.names.length} parts · {pair}{level !== 'flyers' && ' per pair'} <ChevronDown aria-hidden size={18} /></summary>
      <p>{level === 'flyers' ? 'One candidate and one examiner.' :
        'You’ll practise with a simulated partner. A group of three has ' + group + ' in the exam.'}</p>
      <ol>
        {session.names.map((name, i) =>
          <li key={name}><span>{i + 1}. {name}</span><strong>{level === 'flyers' ? clockTime(durations[i]) : partTimes[i]}</strong></li>
        )}
      </ol>
      <p>{level === 'flyers' ? 'The part times are practice targets.' : 'Shorter timers show individual tasks.'} Finish your answer even if time runs out.</p>
    </details>
  )
}

function Preflight({ session }: Props) {
  const { preferences, online, setOnline, configured } = useStore()
  const router = useRouter()
  const { level, part, mode, set, drill, scenarios } = session.props
  const [browserSpeech, allowBrowser] = useState(false)
  const [supported] = useState(supportsBrowserSpeech)
  const { input, phase, checked, notice, retell, voice: status } = session.snapshot()
  const voice = input === 'vad' || input === 'ptt'
  const check = voice && !checked
  const topic = findDrill(drill?.id)?.topic
  const aiEnabled = configured && online && input !== 'partner'
  const browserEnabled = voice && !aiEnabled && supported && browserSpeech
  const privateMock = mode === 'exam' && voice && !aiEnabled && !browserEnabled
  const begin = () => session.start(aiEnabled, preferences.speed, preferences.captions, browserEnabled, privateMock)
  if (phase === 'checking') return (
    <section className="sp-start sp-panel">
      <MicCheck listening={status === 'listening'} cancel={() => session.cancelCheck()} />
    </section>
  )
  return (
    <>
      <header className="sp-top">
        <Link href={session.returnPath} className="icon-btn" aria-label="Go back"><ArrowLeft /></Link>
        <span className="sp-heading"><strong>{rules[level].label}</strong>
          <span>{drill ? 'Question drill' : part ? 'Quick practice' : mode === 'exam' ? 'Mock exam' : 'Practice mode'}</span>
        </span>
        <SettingsButton />
      </header>
      <section className="sp-start sp-panel">
        <div className="sp-mic-art" aria-hidden>
          <Sparkles size={25} /><span>{input === 'text' ? <Keyboard /> : input === 'partner' ? <Users /> : checked ? <Check /> : <Mic />}</span><Sparkles size={17} />
        </div>
        <h1>{check ? 'Let’s check your mic' : voice ? 'Your mic is ready!' : 'Ready to begin?'}</h1>
        {notice && <p className="sp-note" role="alert">{notice}</p>}
        <p className="sp-instruction" role="status">
          {input === 'text' ? 'Type your answers for a score, tips and examples.'
            : input === 'partner' ? 'Speak to a friend or grown-up for a listener check. Choose Type for a scored report.'
            : checked ? input === 'vad' ? 'Just speak when it’s your turn. I’ll listen.' : 'Hold the mic or space bar while you speak.'
            : 'Tap Check microphone. Wait for the volume bar, then speak.'}
        </p>
        <InputPicker input={input} choose={choice => session.select(choice)} />
        <div className="sp-options">
          {scenarios?.length === 1 ? (
            <span>{scenarios[0].title} · Part {scenarios[0].part}</span>
          ) : drill || part ? (
            <span>{drill ? 'One question' + (topic ? ' · ' + topic : '') : session.names[session.snapshot().turn.part - 1]}</span>
          ) : (
            <label className="sp-set">
              <span className="sr-only">Choose a test set</span>
              <select value={scenarios ? 0 : set} onChange={e => router.replace(`/exam/${rules[level].slug}?mode=${mode}&set=${e.target.value}`)}>
                {scenarios && <option value="0">Mixed paper</option>}
                {setNumbers(level).map(n => <option key={n} value={n}>Test set {n}</option>)}
              </select>
            </label>
          )}
          {session.turns.some(turn => turn.visual) && mode === 'practice' && (
            <label className="sp-extra">
              <input type="checkbox" aria-label="Audio descriptions · Listen and retell" checked={retell} onChange={e => session.retell(e.target.checked)} />
              <span>Audio descriptions</span>
            </label>
          )}
        </div>
        {mode === 'exam' && <ExamPlan session={session} />}
        {configured && input !== 'partner' && (
          <label className="sp-opt-in">
            <input type="checkbox" checked={online} onChange={e => setOnline(e.target.checked)} />
            <span><strong>Grown-ups only</strong> · Allow OpenAI to process spoken and typed answers for live feedback this visit.</span>
          </label>
        )}
        {voice && !aiEnabled && supported && (
          <label className="sp-opt-in sp-score-option">
            <input type="checkbox" checked={browserSpeech} onChange={e => allowBrowser(e.target.checked)} />
            <span><strong>{mode === 'exam' ? 'Use browser speech recognition' : 'Score my spoken answers'}</strong>
              Grown-ups only · Allow browser speech recognition this session. Audio may go to the browser’s speech service.</span>
          </label>
        )}
        {voice && !aiEnabled && <p className="sp-scoring-note" role="status">
          {privateMock ? <><strong>For grown-ups</strong> · Start with on-device scoring to transcribe the recordings after the exam.
            Audio stays here. The first download is about 45 MB.</>
            : browserEnabled ? 'We’ll score the words your browser recognises. You can type any it misses.'
            : <>For a private score, choose <strong>Transcribe on device</strong> after recording or type your words.</>}
        </p>}
        <button className="primary sp-start-action" onClick={check ? () => session.check() : begin}>
          {check ? <><Mic /> Check microphone</> :
            <>{privateMock ? 'Start exam and score on device' : mode === 'exam' ? 'Start exam' : 'Start practice'} <ArrowRight /></>}
        </button>
        {privateMock && checked && <button className="sp-quiet" type="button"
          onClick={() => session.start(false, preferences.speed, preferences.captions)}>Record for self-review only</button>}
        {voice && <TestMyMic onReady={() => session.acceptMicTest()}/>}
        <div className="sp-privacy">
          {input === 'partner' || input === 'text' ? <span>Your microphone will stay off.</span> :
            <span>Recordings stay in memory until you leave.</span>}
          {!configured && <details>
            <summary>About online AI <CircleHelp size={16} aria-hidden /></summary>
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
        <Link href={session.returnPath} onClick={() => session.dispose()} className="secondary">End session</Link>
        <button className="primary" onClick={resume}><Play size={19} /> Resume</button>
      </div>
    </dialog>
  )
}

function Meter() {
  return <div className="sp-meter" role="meter" aria-label="Microphone volume" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100}><div /></div>
}

function Speaker({ session }: Props) {
  const { voice, phase, input } = session.snapshot()
  const talking = voice === 'speaking'
  const recording = voice === 'recording'
  const thinking = voice === 'thinking'
  const status = phase === 'connecting' ? 'Getting ready…'
    : phase === 'grading' ? 'Making your report…'
    : phase === 'review' ? input === 'partner' ? 'Check together' : 'Listen to your answer'
    : thinking ? 'Thinking…'
    : talking ? `${session.speaker} is speaking`
    : phase === 'feedback' ? 'Your turn is complete'
    : recording ? 'Listening… Recording'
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
  const { history, recognised, spokenCaption, speakingLine, voice } = session.snapshot()
  const box = useRef<HTMLDivElement>(null)
  const followSpeech = Boolean(spokenCaption)
  useLayoutEffect(() => {
    const node = box.current!
    const line = node.querySelector('.sp-current') ?? node.lastElementChild
    function reveal() {
      node.style.setProperty('--current-line', (line?.clientHeight ?? 0) + 10 + 'px')
      if (!line) return
      // A partner's long turn can run to several screens on a phone.
      // Show its beginning in text mode, or follow the live words in voice mode.
      const target = line.getBoundingClientRect()
      const box = node.getBoundingClientRect()
      node.scrollTop += !followSpeech && target.height > box.height - 8
        ? target.top - box.top - 4 : target.bottom - box.bottom + 4
    }
    reveal()
    if (!line) return
    const observer = new ResizeObserver(reveal)
    observer.observe(line)
    return () => observer.disconnect()
  }, [history, recognised, speakingLine, followSpeech])
  return (
    <div className="sp-transcript" role="log" aria-label="Live captions" aria-live="polite" ref={box} tabIndex={0}>
      {history.map(({ name, text }, i) => {
        if (i === recognised) return null
        const reading = speakingLine === i && voice === 'speaking'
        const current = i === (speakingLine ?? history.length - 1)
        return (
          <p key={i} className={current ? 'sp-current' : undefined} data-long={text.length > 230 || undefined}>
            <b>{name}</b> {reading && spokenCaption ? spokenCaption : text}
          </p>
        )
      })}
    </div>
  )
}

function SpokenAnswer({ session }: Props) {
  const { captions, childCaption, history, recognised } = session.snapshot()
  const partial = captions && childCaption
  const text = partial || (recognised !== undefined && history[recognised]?.text)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = box.current
    if (node) node.scrollTop = node.scrollHeight
  }, [text])
  if (!text) return null
  return (
    <div ref={box} className="sp-utterance" tabIndex={0} role="status" aria-live={partial ? 'off' : 'polite'}>
      <strong>{partial ? 'I hear' : 'You said'}</strong>{' '}
      <span>{text}</span>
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
  const { take, turn, draft } = session.snapshot()
  const [reviewer, setReviewer] = useState<'self' | 'human'>(take ? 'self' : 'human')
  const practice = session.props.mode === 'practice'
  const [manual, setManual] = useState(!practice && !session.scoringOnDevice)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = panel.current
    if (node && node.getBoundingClientRect().bottom > window.innerHeight) node.scrollIntoView({block: 'nearest'})
  }, [take, manual])
  if (take && session.scoringOnDevice && turn.visual?.kind === 'card' && turn.visual.asking) return (
    <div className="sp-review" ref={panel}>
      <p>Did you ask for the missing detail?</p>
      <div className="sp-row">
        <button className="primary" onClick={() => session.review('self', 'yes')}>Yes <Check size={19} /></button>
        <button className="secondary" onClick={() => session.retry()}>Try again</button>
        <button className="sp-quiet" onClick={() => session.review('self', 'unsure')}>Move on</button>
      </div>
    </div>
  )
  if (take && !manual) return (
    <div className="sp-review" ref={panel}>
      <div className="sp-row"><Take blob={take} /></div>
      <p>{practice ? 'Add your words for a score' : 'Add your words to the report'}</p>
      {draft.trim() ? <span role="status">Check the words below. Correct anything you didn’t say before sending.</span>
        : session.useOnlineSpeech ? <span>Listen back and type exactly what you said.</span>
        : <DeviceTranscript take={take} onText={text => session.edit(text)}/>}
      <AnswerBox session={session} scoring={practice} />
      <div className="sp-row">
        <button type="button" className="secondary" onClick={() => session.retry()}>
          <RotateCcw size={18} aria-hidden/> Try again
        </button>
        {!draft.trim() && <button type="button" className="sp-quiet" onClick={() => setManual(true)}>Self-review without a score</button>}
      </div>
    </div>
  )
  const question = turn.visual?.kind === 'card' && turn.visual.asking ? 'Did you ask for the missing detail?'
    : turn.visual?.kind === 'difference' ? 'Did you explain what changed?'
    : turn.phase === 'comparison' ? 'Did you compare the two pictures?'
    : turn.phase === 'decision' ? 'Did you weigh the options and try to reach a decision?'
    : turn.phase === 'longTurn' ? 'Did you develop your ideas and give reasons?'
    : turn.phase === 'response' || turn.phase === 'comment' ? 'Did you respond to what your partner said?'
    : turn.phase === 'discussion' || turn.phase === 'reaction' ? 'Did you share an idea and invite your partner in?'
    : turn.visual?.kind === 'story' ? 'Did you tell this part of the story?'
    : 'Was your answer clear to the listener?'
  return (
    <div className="sp-review" ref={panel}>
      {take && <div className="sp-row"><Take blob={take} /></div>}
      {take && <p>Self-review records your progress without a language score.</p>}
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
      {take && <button className="sp-quiet" onClick={() => setManual(false)}>Type what I said for a score</button>}
    </div>
  )
}

function AnswerBox({ session, scoring }: Props & { scoring?: boolean }) {
  const { draft, take, phase, index } = session.snapshot()
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer:coarse)').matches) field.current?.focus({ preventScroll: true })
  }, [index, phase])
  const label = take ? 'Type what you said' : 'Type your answer'
  return (
    <>
      <form className={scoring ? 'sp-answer sp-score-answer' : 'sp-answer'} onSubmit={e => { e.preventDefault(); void session.submit() }}>
        <textarea aria-label={label} placeholder={label + '…'} ref={field} rows={2} maxLength={3000} value={draft}
          onChange={e => session.edit(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              void session.submit()
            }
          }} />
        <button className="primary" aria-label={scoring ? undefined : 'Send answer'} disabled={!draft.trim()}>
          {scoring && (session.snapshot().turn.visual?.kind === 'story' ? 'Add to my story' : 'Score my answer')}
          <Send size={scoring ? 19 : 23} aria-hidden />
        </button>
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
      <button className="secondary sp-type-instead" onClick={() => session.typeInstead()} aria-label="Type instead"><Keyboard size={21} /> <span>Type</span></button>
    </div>
  )
}

function PracticeFeedback({ session }: Props) {
  const { paused, index, voice, retry } = session.snapshot()
  const attempts = session.feedback
  const [picture, choose] = useState(attempts.at(-1)?.picture)
  const [action, move] = useState<'retry' | 'advance'>()
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Unmounting the card releases its player and private shadow recording
    // before another question starts or any recognition channel is armed.
    if (action) session[action]()
    else {
      const node = panel.current
      node?.focus({ preventScroll: true })
      if (node && node.getBoundingClientRect().bottom > window.innerHeight)
        node.scrollIntoView({ block: 'start' })
    }
  }, [action, session])
  if (action) return null
  const { review } = attempts.find(item => item.picture === picture) ?? attempts[attempts.length - 1]
  return (
    <div className="sp-result" tabIndex={-1} ref={panel}>
      {picture && (
        <label className="sp-row sp-story-select">Review story picture
          <select value={picture} onChange={event => choose(Number(event.target.value))}>
            {attempts.map(item => <option key={item.picture} value={item.picture}>Picture {item.picture}</option>)}
          </select>
        </label>
      )}
      {session.reply && (
        <p className="sp-reply" role="status">
          {voice === 'speaking' && <Volume2 size={19} aria-label="Speaking" />}
          <strong>{session.role}</strong> {session.reply}
        </p>
      )}
      <InstantFeedback review={review} level={session.props.level} online={session.useOnlineSpeech}
        recording={session.feedbackRecording(review)} paused={paused} disabled={voice === 'speaking'}
        onBusyChange={session.setFeedbackBusy} />
      <div className="sp-row sp-continue">
        {retry && picture === attempts.at(-1)?.picture && <button className="secondary" onClick={() => move('retry')}><RotateCcw size={19} /> Try again</button>}
        <button className="primary" onClick={() => move('advance')}>
          {index === session.turns.length - 1 ? 'See my report' : 'Next'} <ArrowRight size={20} />
        </button>
      </div>
    </div>
  )
}

function Controls({ session }: Props) {
  const { phase, turn, retry, input, voice, hints, captions, index, provider, manualFinish, preview } = session.snapshot()
  const { preferences } = useStore()
  const isFinal = index === session.turns.length - 1
  const canAnswer = phase === 'turn' || phase === 'review'
  if (session.feedback.length) return <PracticeFeedback session={session} />
  return (
    <div className="sp-controls">
      <Speaker session={session} />
      {phase === 'turn' && preview > 0 && voice !== 'speaking' && (
        <div className="sp-row sp-preview">
          <strong>{turn.phase === 'longTurn' ? 'Thinking time' : 'Look at the ideas'} · {clockTime(preview)}</strong>
          <button className="secondary" onClick={() => session.startNow()}>Start now</button>
        </div>
      )}
      {(input === 'vad' || input === 'ptt') && (
        <div className="sp-source">
          <span role="status">{session.scoringOnDevice ? 'On-device scoring after the exam' : providers[provider]}</span>
          {phase === 'turn' && (voice === 'recording' || voice === 'listening') && <Meter />}
        </div>
      )}
      {captions && <Transcript session={session} />}
      {session.introducing && (
        <button className="sp-quiet" onClick={() => session.skipIntroduction()}>Skip to question <ArrowRight size={17} /></button>
      )}
      <SpokenAnswer session={session} />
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
      {phase === 'turn' && session.canWaitForDone && (
        <label className="sp-extra">
          <input type="checkbox" checked={manualFinish} onChange={event => session.waitForDone(event.target.checked)} />
          Keep recording through pauses until I tap “I’m done”
        </label>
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
        {phase === 'turn' && session.partnerLine && (
          <button onClick={() => session.replay(true)} disabled={voice === 'recording' || voice === 'thinking'}>
            <Users size={19} /> Hear partner again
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
  const timed = mode === 'exam' || turn.visual?.kind === 'photo' || Boolean(turn.phaseSeconds)
  const ready = phase !== 'grading' && phase !== 'connecting'
  const title = session.props.drill ? 'Question drill' : session.names[turn.part - 1]
  const topic = findDrill(session.props.drill?.id)?.topic
  return (
    <>
      <header className="sp-top">
        <span className="sp-part">
          {session.props.drill ? rules[session.props.level].label : <>Part {turn.part} of {session.names.length}</>}
          {celebrate && <span role="status" className="sp-celebrate">
            <Sparkles size={18} aria-hidden />
            <span className="sr-only">Part {turn.part - 1} complete!</span>
          </span>}
        </span>
        {timed && <span className="sp-clock" role="timer"><Timer size={18} />
          <span>{turn.phase ? phases[turn.phase] : 'Part'}</span>
          {seconds ? clockTime(seconds) : 'Finish your turn'}
        </span>}
        <button className="icon-btn" onClick={session.pause} aria-keyshortcuts="Escape" aria-label="Pause or end session">
          <Pause size={23} />
        </button>
      </header>
      {ready ? (
        <section className="sp-board">
          {!session.props.drill && <p className="sp-exam-name">{rules[session.props.level].label}</p>}
          <h1>{title}</h1>
          {topic && <p className="sp-topic">{topic}</p>}
          {session.snapshot().retell && <p>Listen and retell · Audio descriptions</p>}
          {!session.props.drill && <div className="sp-progress" role="progressbar" aria-label="Question" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={session.turns.length}>
            <div style={{ width: (index + 1) / session.turns.length * 100 + '%' }} />
          </div>}
          {(turn.visual || turn.cover) && <div className="sp-visual"><ExamVisual turn={turn} mock={mode === 'exam'} /></div>}
          <div className={turn.visual ? 'sp-panel sp-task' : 'sp-panel sp-task sp-no-picture'}>
            {!paused && <Controls session={session} />}
          </div>
          {notice && <p role="status" className="sp-note">{notice}</p>}
        </section>
      ) : (
        <section className="sp-busy sp-panel"><h1>{phase === 'grading' ? mode === 'exam' ? closing : 'Well done!' : 'Let’s begin'}</h1><Speaker session={session} /><SpokenAnswer session={session} /></section>
      )}
      {paused && <BreakDialog session={session} />}
    </>
  )
}

export default function ExamStage(props: ExamProps) {
  const { preferences } = useStore()
  const [session] = useState(() => new SpeakingSession(props, preferences))
  const view = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot)
  const root = useRef<HTMLElement>(null)
  useEffect(() => { session.setHandlers(props) }, [session, props])
  useEffect(() => {
    session.watchLevel(value => {
      const level = Math.max(0, Math.min(1, value))
      root.current?.style.setProperty('--voice-level', String(level))
      root.current?.querySelector('[role=meter]')?.setAttribute('aria-valuenow', String(Math.round(100 * level)))
    })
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
