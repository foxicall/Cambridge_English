'use client'

import { useLayoutEffect, useRef } from 'react'
import { Mic, X } from 'lucide-react'
import './mic-check.css'

type Props = {
  listening: boolean
  cancel: () => void
  heading?: 'h1' | 'h3'
}

export function MicCheck({listening, cancel, heading: Heading = 'h1'}: Props) {
  const panel = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // On a phone the button can be a screen below the prompt. Re-centre
    // after the browser's permission sheet closes and the meter appears.
    panel.current?.scrollIntoView({block:'center'})
  }, [listening])
  return <div ref={panel} className="mic-check">
    <span className="mic-symbol" aria-hidden><Mic size={32}/></span>
    <div role="status" aria-atomic="true">
      <Heading>{listening ? 'Speak now' : 'Starting your mic…'}</Heading>
      <p>{listening ? 'Say “Hello, Ms Clara!”' : 'Allow microphone access if asked. Wait for the volume bar.'}</p>
    </div>
    {listening && <div className="mic-level">
      <span>Microphone volume</span>
      <div role="meter" aria-label="Microphone volume" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100}>
        <div />
      </div>
      <p>You have up to 8 seconds.</p>
    </div>}
    <button className="secondary" onClick={cancel}><X size={18} aria-hidden/>Cancel check</button>
  </div>
}
