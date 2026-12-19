'use client'

import {useEffect, useRef, useState} from 'react'
import {flushSync} from 'react-dom'
import Link from 'next/link'
import {ArrowRight, Keyboard, Lightbulb, Mic, RotateCcw, Star, Users, Volume2, X} from 'lucide-react'
import {Zoom} from './illustrations/Zoom'
import {ParkScene} from './illustrations/ParkScene'
import {useStore} from '@/lib/store'
import {localOutcome, localReply, safeForReview} from '@/lib/scoring/local'
import ParkMicrophone from './ParkMicrophone'
import {speak, stopSpeaking} from '@/lib/voice'
import {getExam} from '@/lib/exam'
import type {Observation, Outcome} from '@/lib/types'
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

export function ParkLesson({index,setIndex,playing,play,stop,notice,close}:ReturnType<typeof usePark>) {
  const {profile,saveSession,savePark} = useStore()
  const [zoom,showZoom] = useState(false)
  const [repair,setRepair] = useState(false)
  const [help,setHelp] = useState(false)
  const [attempts,setAttempts] = useState(0)
  const [reply,setReply] = useState('')
  const [seconds,setSeconds] = useState(0)
  const [kind,setKind] = useState<'choice'|'text'|'human'|'self'|'mic'|'spoken'>('choice')
  const [checked,setChecked] = useState(false)
  const [consent,setConsent] = useState(false)
  const [said,setSaid] = useState('')
  const microphone = kind === 'mic'
  const [clip,setClip] = useState('')
  const [observation,setObservation] = useState<Observation>()
  const [summary,setSummary] = useState('')
  const source = useRef('')
  const audio = useRef<HTMLAudioElement>(null)
  const main = useRef<HTMLElement>(null)
  const turn = turns[index]
  const question = prompts[index]

  function clear() {
    if (source.current) URL.revokeObjectURL(source.current)
    source.current = ''
  }
  useEffect(() => {
    main.current?.focus()
    const hidden = () => {
      if (document.hidden) {
        audio.current?.pause()
        stopSpeaking()
      }
    }
    document.addEventListener('visibilitychange',hidden)
    return () => { clear(); stopSpeaking(); document.removeEventListener('visibilitychange',hidden) }
  }, [])

  function repeat() {
    setRepair(true)
    audio.current?.pause()
    play(question,true)
  }
  function exit() {
    if (microphone) flushSync(() => change('choice'))
    if (summary || confirm('Leave this warm-up? Completed pictures will be saved.')) close()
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
    setSeconds(0)
    setSaid('')
    setKind(input)
    setReply('')
    setObservation(undefined)
  }

  function recorded(text:string, blob:Blob, duration:number, message:string) {
    source.current = URL.createObjectURL(blob)
    setClip(source.current)
    setSeconds(duration)
    if (!text) {
      setKind('self')
      setReply(message)
      return
    }
    const answer = {turnId:turn.id,text,helped:help,seconds:duration,words:turn.words,part:1,prompt:question,input:'voice' as const}
    const result = localReply(answer,'practice')
    if (result.feedback === turn.prompt) {
      change('choice')
      repeat()
      return
    }
    setKind('spoken')
    if (safeForReview(text)) setSaid(text)
    const outcome = localOutcome(answer)
    review(outcome, result.feedback, /\b(sorry|actually|I mean)\b/i.test(text))
    if (outcome === 'Independent' || outcome === 'With a hint') {
      play(result.feedback === 'Yes, the dog is on the bench!' ? models[index] : result.feedback)
    }
  }

  const evidence = kind === 'self' ? 'self' : kind === 'human' ? 'human' : 'local'
  function review(outcome:Outcome, feedback?:string, corrected = false) {
    if (outcome === 'Try again' || outcome === 'Unobserved') {
      setAttempts(attempts+1)
      if (outcome === 'Try again') hint()
      else setReply('Please try that again, or ask someone to listen.')
      return
    }
    setObservation({turnId:turn.id,part:1,repair:corrected || repair || attempts>0,evidence,outcome})
    setReply(feedback || (index ? 'You described the kite!' : 'You told me where the dog was. Can you tell me the whole idea?'))
  }
  function next() {
    stop()
    clear()
    setSaid('')
    setClip('')
    const result:Observation = observation ?? {turnId:turn.id,part:1,evidence,
      outcome:attempts && help ? 'Try again' : 'Unobserved'}
    if (!index) {
      savePark({observation:result,seconds})
      setIndex(1)
      setObservation(undefined)
      setHelp(false)
      setRepair(false)
      setReply('')
      setKind('choice')
      setSeconds(0)
      setAttempts(0)
      play(prompts[1])
      return
    }
    const message = result.outcome === 'Independent' ? 'You told me where the kite was without a hint.' : 'You finished both pictures.'
    setSummary(message)
    saveSession({
      id:crypto.randomUUID(),level:'flyers',part:1,set:1,variant:'today',mode:'practice',date:new Date().toISOString(),
      seconds:(profile.park?.seconds ?? 0)+seconds,
      observations:profile.park ? [profile.park.observation,result] : [result],
      evaluation:{source:'local',score:null,criteria:[],parts:[],strengths:[message],tips:['Next time, describe a different place.'],
        suggestions:['on the bench','above the tree','under'],upgrades:[],vocabulary:[]}
    })
  }
  return <main className="park" tabIndex={-1} ref={main} onKeyDown={e => {
    if (zoom) return
    if (e.key === 'Escape') {
      if (microphone) change('choice')
      else exit()
    }
    if (!summary && !microphone && !(e.target instanceof HTMLInputElement)) {
      if (e.key.toLowerCase()==='r') repeat()
      if (e.key.toLowerCase()==='h') hint()
    }
  }}>
    <div className="flex items-center justify-between gap-2">
      <h1>{summary ? 'Well done!' : 'Can you spot what changed?'}</h1>
      <button className="icon-btn shrink-0" aria-label="Close warm-up" onClick={exit}><X/></button>
    </div>
    <p>Today’s warm-up · 3 min</p>
    <button className="park-art" disabled={microphone} aria-label="Enlarge the park picture" onClick={() => showZoom(true)}>
      <ParkScene kite={!!index}/>
    </button>
    {zoom && <Zoom title="Your picture" dismiss={()=>showZoom(false)}><ParkScene kite={!!index}/></Zoom>}
    {summary ? <>
      <h2 role="status"><Star className="inline" fill="var(--gold)"/> {summary}</h2>
      <p>Next time, try a new place.</p>
      <div className="park-row"><button className="primary" onClick={close}>Finish</button>
        <Link className="secondary" href="/exam/flyers?mode=practice&set=2&part=1">One more</Link></div>
    </> : <>
      <div aria-live="polite">
        <p>{playing ? 'Ms Clara is speaking' : microphone ? 'Ms Clara says' : observation ? 'Nice work!' : 'Your turn'}</p>
        <h2>{question}</h2>
        {reply && <p>{reply}</p>}{notice && <p>{notice}</p>}
      </div>
      {said && <section className="park-upgrade" aria-label="Your answer" aria-live="polite">
        <div><strong>You said</strong><p>{said}</p></div>
        {observation && <div><strong>The full sentence</strong><p>{models[index]}</p>
          <button onClick={() => {audio.current?.pause();play(models[index],true)}}><Volume2 aria-hidden/>Hear the full sentence</button></div>}
      </section>}
      {clip && <audio aria-label="Listen to your answer" className="mx-auto max-w-full mt-3" ref={audio} controls src={clip} onPlay={stop}/>}
      {microphone ? <ParkMicrophone words={turn.words} checked={checked} setChecked={setChecked} consent={consent}
        setConsent={setConsent} onAnswer={recorded} onSwitch={change}/> :
      observation ? <div className="park-row">
        <button className="primary" onClick={next}>{index ? 'Finish pictures' : 'Next picture'}<ArrowRight/></button>
        <button className="secondary" onClick={() => {setRepair(true);change('choice')}}>Try again</button>
      </div> : <>
        {kind === 'choice' && <div className="park-row">
          <button className="primary" disabled={playing} onClick={() => change('mic')}><Mic/>Record my answer</button>
          <button className="secondary" onClick={() => setKind('text')}><Keyboard/>Type</button>
          <button className="secondary" onClick={() => setKind('human')}><Users/>Practise with someone</button>
        </div>}
        {kind === 'text' ? <form className="park-row" onSubmit={e => {
          e.preventDefault()
          const text = String(new FormData(e.currentTarget).get('text')).trim()
          const answer = {turnId:turn.id,text,helped:help,seconds:0,words:turn.words,part:1,prompt:question,input:'text' as const}
          const response = localReply(answer,'practice')
          if (response.feedback === turn.prompt) repeat()
          else review(localOutcome(answer),response.feedback,/\b(sorry|actually|I mean)\b/i.test(text))
          e.currentTarget.reset()
        }}><input aria-label="Your answer" name="text" autoComplete="off" placeholder="Your answer" required maxLength={240}/><button className="primary">Check</button></form>
        : kind === 'spoken' ? <button className="primary mt-4" onClick={() => change('mic')}><Mic/>Try again</button>
        : kind !== 'choice' && <>
          <p className="mt-4">{kind === 'human' ? 'Ask your partner' : 'Listen back'} · Did you say where the {index ? 'kite' : 'dog'} was?</p>
          <div className="park-row">
            <button className="primary" onClick={() => review(help ? 'With a hint' : 'Independent')}>Yes</button>
            <button className="secondary" onClick={() => {change('choice');review('Try again')}}>Try again</button>
          </div>
        </>}
        {help && <p>{starter[index]} <button onClick={() => {setReply(models[index]);play(models[index])}}>Hear an example</button></p>}
        <div className="park-row">
          <button onClick={repeat}><RotateCcw/>Say that again</button>
          <button onClick={hint}><Lightbulb/>Help me start</button>
          {kind !== 'choice' && <button onClick={() => change('choice')}>Change input</button>}
          <button onClick={next}>Skip picture</button>
        </div>
      </>}
    </>}
    {!microphone && <Link className="park-full" href="/exam/flyers?mode=practice&set=1">Full A2 Flyers practice <ArrowRight size={18}/></Link>}
  </main>
}
