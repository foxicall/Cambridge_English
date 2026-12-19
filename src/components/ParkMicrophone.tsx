'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Keyboard, Mic, Square, Users } from 'lucide-react'
import { useStore } from '@/lib/store'
import { supportsBrowserSpeech, VoiceEngine, type VoiceProvider } from '@/lib/voice'

type Phase = 'ready' | 'checking' | 'connecting' | 'listening' | 'recording' | 'thinking'

const status: Record<Phase, string> = {
  ready: 'Let’s check your microphone',
  checking: 'Say “Hello, Ms Clara!” for two seconds.',
  connecting: 'Getting your microphone ready…',
  listening: 'Listening… You can speak now.',
  recording: 'Recording… I’ll wait for you to finish.',
  thinking: 'Checking your words…',
}

const providerNames: Record<VoiceProvider, string> = {
  realtime: 'Live AI conversation',
  http: 'AI speech recognition',
  browser: 'Browser speech recognition',
  local: 'Record and review',
}

type Props = {
  words: string[]
  checked: boolean
  setChecked: (ready: boolean) => void
  consent: boolean
  setConsent: (on: boolean) => void
  onAnswer: (text: string, blob: Blob, seconds: number, notice: string) => void
  onSwitch: (input: 'choice' | 'text' | 'human') => void
}

export default function ParkMicrophone({ words, checked, setChecked, consent, setConsent, onAnswer, onSwitch }: Props) {
  const { preferences, configured, online, setOnline } = useStore()
  const active = useRef<VoiceEngine | null>(null)
  const meter = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const [supported] = useState(supportsBrowserSpeech)
  const [phase, setPhase] = useState<Phase>('ready')
  const [provider, setProvider] = useState<VoiceProvider>()
  const [partial, setPartial] = useState('')
  const [notice, setNotice] = useState('')
  const cloud = configured && online
  const browser = !cloud && supported && consent

  const stop = useCallback(() => {
    const engine = active.current
    active.current = null
    engine?.dispose()
  }, [])

  const cancel = useCallback((message = '') => {
    stop()
    setPhase('ready')
    setProvider(undefined)
    setNotice(message)
    setPartial('')
  }, [stop])

  useEffect(() => {
    panel.current?.focus()
    function hidden() {
      if (document.hidden && active.current) cancel('Your microphone is off. Start again when you’re ready.')
    }
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', stop)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', stop)
    }
  }, [cancel, stop])

  async function begin() {
    if (active.current) return
    let fallback = ''
    setNotice('')
    const engine = new VoiceEngine({
      onLevel: level => {
        if (active.current !== engine || !meter.current) return
        const volume = Math.round(level * 100)
        meter.current.setAttribute('aria-valuenow', String(volume))
        meter.current.style.setProperty('--volume', volume + '%')
      },
      onProvider: name => { if (active.current === engine) setProvider(name) },
      onStatus: state => {
        if (active.current !== engine || state === 'idle' || state === 'speaking') return
        setPhase(state)
      },
      onCaption: (text, who) => {
        if (active.current === engine && who === 'child') setPartial(text)
      },
      onAnswer: (text, blob, seconds) => {
        if (active.current !== engine) return
        stop()
        onAnswer(text, blob, seconds, text ? '' : fallback)
      },
      onFallback: message => {
        if (active.current !== engine) return
        fallback = message
        setNotice(message)
      },
      onError: message => {
        if (active.current !== engine) return
        setChecked(false)
        cancel(message)
      },
    })
    active.current = engine
    try {
      if (!checked) {
        setPhase('checking')
        const ready = await engine.check()
        if (active.current !== engine) return
        setChecked(ready)
        cancel(ready ? '' : 'I couldn’t hear you. Try moving closer, or type instead.')
      } else {
        setPhase('connecting')
        await engine.connect('vad', preferences.speed, cloud, browser)
        if (active.current === engine) engine.listen(words)
      }
    } catch (error) {
      if (active.current !== engine) return
      setChecked(false)
      cancel(error instanceof Error ? error.message : 'Check your microphone permission, or type instead.')
    }
  }

  return <section className="park-mic" aria-label="Speak your answer" ref={panel} tabIndex={-1}>
    {provider && <span className="park-provider">{providerNames[provider]}</span>}
    <h3 role="status">{checked && phase === 'ready' ? 'Your microphone is ready!' : status[phase]}</h3>
    {phase === 'ready' ? <>
      {!checked && <p>Say “Hello, Ms Clara!” for two seconds when the bar appears.</p>}
      {configured && <label>
        <input type="checkbox" checked={online} onChange={e => setOnline(e.target.checked)} />
        <span><strong>Grown-ups only</strong> · Allow OpenAI to process spoken and typed answers for live feedback this visit.</span>
      </label>}
      {!cloud && supported && <label>
        <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
        <span><strong>Grown-ups only</strong> · Allow browser speech recognition this warm-up. Audio may go to the browser’s speech service.</span>
      </label>}
      {!cloud && !browser && <p>{!supported && 'Speech recognition is unavailable here. '}Listen back and check your answer on this device.</p>}
      <button className="primary" onClick={begin}><Mic aria-hidden/>{checked ? 'Start listening' : 'Check microphone'}</button>
    </> : <>
      {phase !== 'connecting' && phase !== 'thinking' &&
        <div className="park-meter" ref={meter} role="meter" aria-label="Microphone volume" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}/>}
      {partial && <p className="park-partial" aria-live="polite">{partial}</p>}
      {phase === 'recording' && <button className="primary" onClick={() => active.current?.release()}><Square aria-hidden/>I’m done</button>}
    </>}
    {notice && <p role="alert">{notice}</p>}
    {phase === 'ready' ? <div className="park-row">
      <button onClick={() => onSwitch('text')}><Keyboard aria-hidden/>Type</button>
      <button onClick={() => onSwitch('human')}><Users aria-hidden/>Practise with someone</button>
    </div> : <button onClick={() => cancel()}>Cancel</button>}
  </section>
}
