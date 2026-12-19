'use client'

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { AudioLines, Check, Headphones, Mic, RotateCcw, X } from 'lucide-react'
import { permissionHelp, recordLocal } from '@/lib/voice/audio'
import { displayLevel, SpeechLevel } from '@/lib/voice/levels'
import './mic-check.css'

// Chrome on Android can retain a denial between visits. Safari may not
// implement this permission descriptor at all. getUserMedia is authoritative.
function useMicPermission() {
  const [permission, setPermission] = useState<PermissionState>()
  useEffect(() => {
    let live = true
    let result: PermissionStatus | undefined
    const update = () => { if (live) setPermission(result?.state) }
    async function read() {
      try {
        result = await navigator.permissions?.query({ name: 'microphone' as PermissionName })
        if (!live) return
        update()
        result?.addEventListener?.('change', update)
      } catch { /* The native prompt still works without the Permissions API. */ }
    }
    void read()
    return () => {
      live = false
      result?.removeEventListener?.('change', update)
    }
  }, [])
  return permission
}

function permissionCue(state?: PermissionState) {
  if (state === 'granted') return 'Access is allowed. Wait for the volume bar.'
  if (state === 'denied') return permissionHelp()
  return 'Allow microphone access if asked. Wait for the volume bar.'
}

function Meter({value, label}: {value?: number, label: string}) {
  return <div className="mic-level">
    <span>Microphone volume</span>
    <div role="meter" aria-label="Microphone volume" aria-valuenow={value ?? 0} aria-valuemin={0} aria-valuemax={100}>
      <div style={value === undefined ? undefined : {transform: 'scaleX(' + value / 100 + ')'}} />
    </div>
    <p>{label}</p>
  </div>
}

type Props = {
  listening: boolean
  cancel: () => void
  heading?: 'h1' | 'h3'
}

export function MicCheck({listening, cancel, heading: Heading = 'h1'}: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const permission = useMicPermission()
  useLayoutEffect(() => {
    // On a phone the button can be a screen below the prompt. Re-centre
    // after the browser's permission sheet closes and the meter appears.
    panel.current?.scrollIntoView({block:'center'})
  }, [listening])
  return <div ref={panel} className="mic-check">
    <span className="mic-symbol" aria-hidden><Mic size={32}/></span>
    <div role="status" aria-atomic="true">
      <Heading>{listening ? 'Speak now' : 'Starting your mic…'}</Heading>
      <p>{listening ? 'Say “Hello, Ms Clara!”' : permissionCue(permission)}</p>
    </div>
    {listening && <Meter label="You have up to 8 seconds."/>}
    <button className="secondary" onClick={cancel}><X size={18} aria-hidden/>Cancel check</button>
  </div>
}

type Trial = 'opening' | 'recording' | 'review' | 'error'

// This separate, optional test never enters a session, recogniser or scoring
// pipeline. Release capture before playing the recording on a phone speaker.
export function TestMyMic({onReady}: {onReady: () => void}) {
  const title = useId()
  const permission = useMicPermission()
  const dialog = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLAudioElement>(null)
  const active = useRef<AbortController | null>(null)
  const [phase, setPhase] = useState<Trial>('opening')
  const [level, setLevel] = useState(0)
  const [remaining, setRemaining] = useState(3)
  const [message, setMessage] = useState('')

  const release = useCallback(() => {
    active.current?.abort()
    active.current = null
  }, [])
  const close = useCallback(() => {
    release()
    dialog.current?.close()
  }, [release])
  useEffect(() => {
    const hidden = () => { if (document.hidden) close() }
    window.addEventListener('pagehide', close)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      release()
      window.removeEventListener('pagehide', close)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [close, release])

  async function start() {
    release()
    const controller = active.current = new AbortController()
    const { signal } = controller
    setPhase('opening')
    setMessage('')
    setRemaining(3)
    setLevel(0)
    if (!dialog.current?.open) dialog.current?.showModal()
    const detector = new SpeechLevel()
    let elapsed = 0
    let nextUpdate = 0
    try {
      const clip = await recordLocal(signal, 3, () => setPhase('recording'), (rms, seconds) => {
        detector.add(rms, seconds)
        elapsed += seconds
        if (elapsed < nextUpdate) return
        nextUpdate = elapsed + 0.06
        setLevel(Math.round(100 * displayLevel(rms)))
        setRemaining(Math.max(1, Math.ceil(3 - elapsed)))
      })
      const audio = player.current
      if (signal.aborted || !audio) return
      if (!detector.hasSignal) throw Error('No sound reached the microphone. Check that it’s on, disconnect your headset and try again.')
      if (!detector.heard) setMessage('That was quiet. Move a little closer if you can’t hear your words.')
      const url = URL.createObjectURL(clip)
      signal.addEventListener('abort', () => {
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
        URL.revokeObjectURL(url)
      }, { once: true })
      audio.disableRemotePlayback = true
      audio.src = url
      setPhase('review')
      try {
        await audio.play()
      } catch {
        if (!signal.aborted) setMessage('Tap Play below to hear your recording.')
      }
    } catch (error) {
      if (signal.aborted) return
      setPhase('error')
      setMessage(error instanceof Error ? error.message : 'Check your microphone and try again.')
    }
  }

  const finished = phase === 'review' || phase === 'error'
  return <>
    <button type="button" className="secondary mic-test-launch" onClick={start} aria-haspopup="dialog">
      <AudioLines aria-hidden size={22}/><span>Test My Mic <span>(Record 3s &amp; Play Back)</span></span>
    </button>
    <dialog ref={dialog} className="sheet mic-test" aria-labelledby={title}
      onCancel={e => {e.preventDefault(); close()}}>
      <div className="mic-check">
        <span className="mic-symbol" aria-hidden>
          {phase === 'review' ? <Headphones size={32}/> : <Mic size={32}/>}
        </span>
        <div role="status" aria-atomic="true">
          <h2 id={title}>{phase === 'opening' ? 'Starting your mic…' : phase === 'recording' ? 'Recording…'
            : phase === 'review' ? 'Can you hear yourself?' : 'Let’s check the mic'}</h2>
          {phase === 'opening' && <p>{permissionCue(permission)}</p>}
          {phase === 'recording' && <p>Say “Hello, Ms Clara!”</p>}
          {phase === 'review' && message && <p>{message}</p>}
        </div>
        {phase === 'recording' && <Meter value={level} label={remaining + (remaining === 1 ? ' second left' : ' seconds left')}/>}
        {phase === 'error' && <p role="alert">{message}</p>}
        <audio controls controlsList="nodownload noremoteplayback" ref={player} hidden={phase !== 'review'} aria-label="Listen to your mic test" onError={() => {
          if (!player.current?.hasAttribute('src')) return
          setPhase('error')
          setMessage('Playback didn’t work. Check your speaker, or try the quick microphone check instead.')
        }}/>
        {phase === 'review' && <button className="primary" type="button" onClick={() => {close(); onReady()}}>
          <Check aria-hidden size={20}/>I can hear myself
        </button>}
        <div className="mic-test-actions">
          {finished && <button className="secondary" type="button" onClick={start}><RotateCcw size={18} aria-hidden/>Try again</button>}
          <button className="secondary" type="button" onClick={close}><X size={18} aria-hidden/>{finished ? 'Close' : 'Cancel test'}</button>
        </div>
        <p className="mic-test-private">This test stays on your device. Closing it deletes the clip.</p>
      </div>
    </dialog>
  </>
}
