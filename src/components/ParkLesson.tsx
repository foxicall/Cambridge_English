'use client'

import {useEffect, useRef, useState} from 'react'
import {flushSync} from 'react-dom'
import Link from 'next/link'
import {ArrowRight, Keyboard, Lightbulb, Mic, RotateCcw, Users, X} from 'lucide-react'
import {Zoom} from './illustrations/Zoom'
import {ParkScene} from './illustrations/ParkScene'
import {useStore} from '@/lib/store'
import {localOutcome, localReply, safeForReview} from '@/lib/scoring/local'
import { evaluate, evaluateTurn, localEvaluation, localTurn } from '@/lib/scoring'
import {coaching} from '@/lib/scoring/feedback'
import InstantFeedback from './insights/InstantFeedback'
import Report from './insights/ListenerReport'
import ParkMicrophone from './ParkMicrophone'
import {audioSample, speak, stopSpeaking} from '@/lib/voice'
import {getExam} from '@/lib/exam'
import type {Answer, Observation, Outcome, Session, TurnReview} from '@/lib/types'
import './park.css'

const prompts = ['In my picture, the dog is under the bench.', 'My kite is in the tree.']
const models = ['The dog is on the bench.', 'The kite is above the tree.']
const cues = ['You found the dog. Where is it?', 'Where is the kite?']
const starter = ['The dog is …','The kite is …']
const turns = getExam('flyers',1).turns.slice(0,2)

export function usePark() {
  const {preferences,profile} = useStore()
  const [open,setOpen] = useState(false)
  const [playing,setPlaying] = useState(false)
  const [notice,setNotice] = useState('')
  const [index,setIndex] = useState(0)
  const serial = useRef(0)
  function stop() {
    serial.current++
    stopSpeaking()
    setPlaying(false)
    setNotice('')
  }
  function play(text:string,slow=false) {
    const token = ++serial.current
    setPlaying(true)
    setNotice('')
    void speak(text,slow ? 0.85 : preferences.speed).catch(() => {
      if (token === serial.current) setNotice('Read the sentence with a friend or try replaying it.')
    }).finally(() => {if (token === serial.current) setPlaying(false)})
  }
  const start = () => {
    const step = profile.park ? 1 : 0
    setIndex(step)
    setOpen(true)
    play(prompts[step])
    window.scrollTo(0,0)
  }
  return {open, start, index,setIndex,playing, play, stop,notice,close:() => {stop();setOpen(false)}}
}

type Attempt = {
  review: TurnReview
  answer?: Answer
  online?: boolean
  recording?: Blob
  pending?: Promise<TurnReview>
  seconds: number
}

function unscored(index: number, observation: Observation): TurnReview {
  const subject = index ? 'kite' : 'dog'
  const checked = observation.evidence === 'self' ? 'You checked' :
    observation.evidence === 'human' ? 'Your partner checked' : ''
  return {
    turnId: turns[index].id, prompt: prompts[index], part: 1, source: 'local', score: null,
    strength: checked && observation.outcome !== 'Unobserved'
      ? checked + ' where the ' + subject + ' was.'
      : 'There are no saved words for the ' + subject + ' picture.',
    advice: [index ? coaching.kite : coaching.bench, coaching.position],
    example: models[index],
  }
}

async function sample(takes: Blob[]) {
  const wav = await audioSample(takes)
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(wav)
  })
}

export function ParkLesson({index,setIndex,playing,play,stop,notice,close}:ReturnType<typeof usePark>) {
  const {profile,saveSession,savePark,configured,online,setOnline} = useStore()
  const cloud = configured && online
  const [zoom,showZoom] = useState(false)
  const [repair,setRepair] = useState(false)
  const [help,setHelp] = useState(false)
  const [reply,setReply] = useState('')
  const [kind,setKind] = useState<'choice'|'text'|'human'|'self'|'mic'|'spoken'>('choice')
  const [checked,setChecked] = useState(false)
  const [consent,setConsent] = useState(false)
  const microphone = kind === 'mic'
  const [clip,setClip] = useState('')
  const [observation,setObservation] = useState<Observation>()
  const [feedback,setFeedback] = useState<TurnReview>()
  const [busy,setBusy] = useState(false)
  const [listeningBack,setListeningBack] = useState(false)
  const [grading,setGrading] = useState(false)
  const [report,setReport] = useState<{session:Session; recordings:Record<string,Blob>}>()
  const history = useRef<Attempt[]>([])
  const requests = useRef<AbortController | null>(null)
  const source = useRef('')
  const take = useRef<{recording:Blob; seconds:number} | null>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const main = useRef<HTMLElement>(null)
  const answerArea = useRef<HTMLDivElement>(null)
  const answered = feedback?.said
  const turn = turns[index]
  const question = prompts[index]

  function clear() {
    if (source.current) URL.revokeObjectURL(source.current)
    source.current = ''
    take.current = null
  }
  useEffect(() => {
    const controller = new AbortController()
    requests.current = controller
    const hidden = () => {
      if (document.hidden) {
        audio.current?.pause()
        stopSpeaking()
      }
    }
    document.addEventListener('visibilitychange',hidden)
    return () => {
      controller.abort()
      clear()
      stopSpeaking()
      document.removeEventListener('visibilitychange',hidden)
    }
  }, [])
  useEffect(() => {
    window.scrollTo(0,0)
    main.current?.focus({preventScroll:true})
  }, [index,report])

  useEffect(() => {
    if (answered) answerArea.current?.scrollIntoView({block:'start'})
  }, [answered])

  function repeat() {
    setRepair(true)
    audio.current?.pause()
    play(question,true)
  }
  function exit() {
    if (microphone) flushSync(() => change('choice'))
    if (confirm('Leave this warm-up? Completed pictures will be saved.')) {
      requests.current?.abort()
      close()
    }
  }
  function hint() {
    setHelp(true)
    setReply(cues[index])
    audio.current?.pause()
    play(cues[index])
  }
  function change(input: 'choice'|'text'|'human'|'mic') {
    stop()
    clear()
    setClip('')
    setListeningBack(false)
    setKind(input)
    setReply('')
    setObservation(undefined)
    setFeedback(undefined)
    setBusy(false)
  }

  function observe(outcome:Outcome, evidence:Observation['evidence'], corrected = false): Observation {
    return {turnId:turn.id, part:1, evidence, outcome, repair:corrected || repair}
  }

  // Keep each take for the open report, even after a retry. The checkpoint
  // and skill history retain only the eventual outcome for each picture.
  function submit(text:string, recording?:Blob, seconds=0) {
    const signal = requests.current?.signal
    if (!signal || signal.aborted) return
    stop()
    const answer:Answer = {turnId:turn.id,text,helped:help,seconds,words:turn.words,part:1,
      prompt:question,input:recording ? 'voice' : 'text',expected:turn.expected}
    const result = localReply(answer,'practice')
    if (result.feedback === turn.prompt) {
      change('choice')
      repeat()
      return
    }
    if (recording) setKind('spoken')
    if (!safeForReview(text)) {
      // Keep the private or unclear utterance out of both requests and history.
      const review = {...localTurn('flyers',answer), prompt:question, example:models[index]}
      history.current.push({review,seconds})
      setFeedback(review)
      setObservation(observe('Unobserved','local'))
      setReply('Please try that again, or ask someone to listen.')
      setHelp(true) // The card shows a model before the next attempt.
      return
    }
    const outcome = localOutcome(answer)
    const observation = observe(outcome,'local',/\b(sorry|actually|I mean)\b/i.test(text))
    const recordingKey = recording ? turn.id + '-take-' + (history.current.length+1) : undefined
    const parkReview = (review: TurnReview):TurnReview => ({
      ...review, prompt:question, recordingKey,
      better:review.better === review.example ? undefined : review.better,
      example:review.example === turn.model ? models[index] : review.example,
    })
    const local = parkReview(localTurn('flyers',answer))
    setFeedback(local)
    const attempt:Attempt = {answer, recording, seconds, online:cloud, review:local}
    history.current.push(attempt)
    // A late response must never replace a new picture or a later retry.
    attempt.pending = evaluateTurn('flyers',answer,'practice',cloud,signal)
      .then(parkReview).catch(() => local).then(review => {
        if (!signal.aborted) {
          attempt.review = review
          setFeedback(current => current === local ? review : current)
        }
        return review
      })
    setObservation(observation)
    if (outcome === 'Try again') {
      setRepair(true)
      hint()
    } else {
      setReply(result.feedback)
      if (recording) play(result.feedback === 'Yes, the dog is on the bench!' ? models[index] : result.feedback)
    }
  }

  function recorded(text:string, blob:Blob, duration:number, message:string) {
    source.current = URL.createObjectURL(blob)
    setClip(source.current)
    if (!text) {
      take.current = {recording:blob,seconds:duration}
      setKind('self')
      setReply(message)
      return
    }
    submit(text,blob,duration)
  }

  function confirmAnswer() {
    const result = observe(help ? 'With a hint' : 'Independent',kind === 'human' ? 'human' : 'self')
    const attempt:Attempt = {review:unscored(index,result), seconds:0, ...take.current}
    if (attempt.recording) attempt.review.recordingKey = turn.id + '-take-' + (history.current.length+1)
    history.current.push(attempt)
    setObservation(result)
    setReply(index ? 'You described the kite!' : 'You told me where the dog was. Can you tell me the whole idea?')
  }

  async function finish(result:Observation, signal:AbortSignal) {
    setGrading(true)
    const attempts = history.current
    const answers = attempts.flatMap(a => a.answer ?? [])
    // Enabling online speech midway never uploads an earlier private take.
    const remote = cloud && answers.length > 0 && attempts.every(a => !a.answer || a.online)
    const takes = attempts.flatMap(a => a.answer && a.recording ? [a.recording] : [])
    const wav = remote && takes.length ? await sample(takes).catch(() => undefined) : undefined
    if (signal.aborted) return
    const [evaluation, reviews] = await Promise.all([
      evaluate('flyers',answers,remote,signal,wav,'practice').then(response => response.evaluation)
        .catch(() => localEvaluation('flyers',answers)),
      Promise.all(attempts.map(attempt => attempt.pending ?? attempt.review)),
    ])
    if (signal.aborted) return
    const checkpoint = profile.park
    let seconds = attempts.reduce((sum,a) => sum + a.seconds,0)
    if (checkpoint && !attempts.some(a => a.review.turnId === turns[0].id)) {
      // A resumed session has an observation, never a recoverable transcript.
      reviews.unshift({...unscored(0,checkpoint.observation),score:checkpoint.score ?? null})
      seconds += checkpoint.seconds
    }
    const message = result.outcome === 'Independent' ? 'You told me where the kite was without a hint.' : 'You finished both pictures.'
    const session:Session = {
      id:crypto.randomUUID(),level:'flyers',part:1,set:1,variant:'today',mode:'practice',date:new Date().toISOString(),
      seconds, observations:checkpoint ? [checkpoint.observation,result] : [result],
      evaluation:{...evaluation,turns:reviews,strengths:[message,...evaluation.strengths.filter(s=>s!==message)].slice(0,2)},
    }
    const recordings:Record<string,Blob> = {}
    for (const {review,recording} of attempts) {
      if (recording && review.recordingKey) recordings[review.recordingKey] = recording
    }
    saveSession(session)
    setReport({session,recordings})
  }

  function next() {
    const signal = requests.current?.signal
    if (!signal || signal.aborted || grading) return
    stop()
    audio.current?.pause()
    const evidence = kind === 'self' ? 'self' : kind === 'human' ? 'human' : 'local'
    const picture = history.current.filter(a => a.review.turnId === turn.id)
    const last = picture.at(-1)?.answer
    const result = observation ?? (last ? observe(localOutcome(last),'local') : observe('Unobserved',evidence))
    if (!picture.length) history.current.push({seconds:0,review:unscored(index,result)})
    if (index) {
      clear()
      void finish(result,signal)
      return
    }
    savePark({observation:result,seconds:picture.reduce((sum,a) => sum+a.seconds,0),score:picture.at(-1)?.review.score ?? null})
    change('choice')
    setIndex(1)
    setHelp(false)
    setRepair(false)
    play(prompts[1])
  }

  if (report) return <Report {...report} online={cloud} onFinish={close}/>
  const success = observation?.outcome === 'Independent' || observation?.outcome === 'With a hint'
  return <main className="park" tabIndex={-1} ref={main} onKeyDown={e => {
    if (zoom) return
    if (e.key === 'Escape') {
      if (microphone) change('choice')
      else exit()
    }
    if (!grading && !busy && !microphone && !(e.target instanceof HTMLInputElement)) {
      if (e.key.toLowerCase()==='r') repeat()
      if (e.key.toLowerCase()==='h') hint()
    }
  }}>
    <div className="flex items-center justify-between gap-2">
      <h1>Can you spot what changed?</h1>
      <button className="icon-btn shrink-0" aria-label="Close warm-up" onClick={exit}><X/></button>
    </div>
    <p>Today’s warm-up · 3 min</p>
    <button className="park-art" disabled={microphone || grading || busy} aria-label="Enlarge the park picture" onClick={() => showZoom(true)}>
      <ParkScene kite={!!index}/>
    </button>
    {zoom && <Zoom title="Your picture" dismiss={()=>showZoom(false)}><ParkScene kite={!!index}/></Zoom>}
    {grading ? <h2 role="status">Preparing your picture report…</h2> : <>
      <div aria-live="polite" ref={answerArea}>
        <p>{playing ? 'Ms Clara is speaking' : microphone ? 'Ms Clara says' : success ? 'Nice work!' : 'Your turn'}</p>
        <h2>{question}</h2>
        {reply && <p>{reply}</p>}{notice && <p>{notice}</p>}
      </div>
      {clip && <audio aria-label="Listen to your answer" className="mx-auto max-w-full mt-3" ref={audio} controls src={clip}
        onPlay={() => {stop();setListeningBack(true)}} onPause={() => setListeningBack(false)}
        onEnded={() => setListeningBack(false)}/>}
      {feedback && <div className="park-feedback">
        <InstantFeedback review={feedback} level="flyers" online={cloud} disabled={playing || listeningBack} onBusyChange={setBusy}/>
      </div>}
      {microphone ? <ParkMicrophone words={turn.words} checked={checked} setChecked={setChecked} consent={consent}
        setConsent={setConsent} onAnswer={recorded} onSwitch={change}/> :
      success ? <div className="park-row">
        <button className="primary" disabled={busy} onClick={next}>{index ? 'Finish pictures' : 'Next picture'}<ArrowRight/></button>
        <button className="secondary" disabled={busy} onClick={() => {setHelp(true);setRepair(true);change('choice')}}>Try again</button>
      </div> : <>
        {kind === 'choice' && <div className="park-row">
          <button className="primary" disabled={playing} onClick={() => change('mic')}><Mic/>Record my answer</button>
          <button className="secondary" onClick={() => setKind('text')}><Keyboard/>Type</button>
          <button className="secondary" onClick={() => setKind('human')}><Users/>Practise with someone</button>
        </div>}
        {kind === 'text' ? <>
          {configured && <label className="park-permission">
            <input type="checkbox" checked={online} disabled={busy} onChange={e => setOnline(e.target.checked)}/>
            <span><strong>Grown-ups only</strong> · Allow OpenAI to process spoken and typed answers for live feedback this visit.</span>
          </label>}
          <form className="park-row" onSubmit={e => {
            e.preventDefault()
            const text = String(new FormData(e.currentTarget).get('text')).trim()
            if (busy || !text) return
            submit(text)
            e.currentTarget.reset()
          }}><input aria-label="Your answer" name="text" autoComplete="off" placeholder="Your answer" required maxLength={240}/><button disabled={busy} className="primary">Check</button></form>
        </> : kind === 'spoken' ? <button disabled={busy} className="primary mt-4" onClick={() => change('mic')}><Mic/>Try again</button>
        : kind !== 'choice' && <>
          <p className="mt-4">{kind === 'human' ? 'Ask your partner' : 'Listen back'} · Did you say where the {index ? 'kite' : 'dog'} was?</p>
          <div className="park-row">
            <button className="primary" onClick={confirmAnswer}>Yes</button>
            <button className="secondary" onClick={() => {change('choice');setRepair(true);hint()}}>Try again</button>
          </div>
        </>}
        {help && !feedback && <p>{starter[index]} <button onClick={() => {setReply(models[index]);play(models[index])}}>Hear an example</button></p>}
        <div className="park-row">
          <button disabled={busy} onClick={repeat}><RotateCcw/>Say that again</button>
          <button disabled={busy} onClick={hint}><Lightbulb/>Help me start</button>
          {kind !== 'choice' && <button disabled={busy} onClick={() => change('choice')}>Change input</button>}
          <button disabled={busy} onClick={next}>Skip picture</button>
        </div>
      </>}
    </>}
    {!microphone && !grading && <Link className="park-full" href="/exam/flyers?mode=practice&set=1">Full A2 Flyers practice <ArrowRight size={18}/></Link>}
  </main>
}
